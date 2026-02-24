import { Router, type Request } from "express";
import { prisma } from "../lib/db";
import {
  authenticate,
  requireRoles,
  ticketInclude,
  STATUS_ORDER,
} from "../lib/middleware";
import {
  createTicketSchema,
  assignTicketSchema,
  updateStatusSchema,
  validate,
} from "../lib/validations";

export const router = Router();

router.get("/", authenticate, async (req: Request, res: any) => {
  const user = req.user!;

  let tickets;
  const include = ticketInclude;

  if (user.role === "MANAGER") {
    tickets = await prisma.supportTicket.findMany({ include });
  } else if (user.role === "SUPPORT") {
    tickets = await prisma.supportTicket.findMany({
      where: { assignedToId: user.userId },
      include,
    });
  } else {
    tickets = await prisma.supportTicket.findMany({
      where: { createdById: user.userId },
      include,
    });
  }

  return res.json({ data: tickets });
});

router.post(
  "/",
  authenticate,
  requireRoles("MANAGER", "USER"),
  validate(createTicketSchema),
  async (req: Request, res: any) => {
    const { title, description, priority } = req.body;

    const ticket = await prisma.supportTicket.create({
      data: {
        title,
        description,
        priority: priority || "MEDIUM",
        createdById: req.user!.userId,
      },
      include: ticketInclude,
    });

    return res.status(201).json({ data: ticket });
  },
);

router.patch(
  "/:id/assign",
  authenticate,
  requireRoles("MANAGER", "SUPPORT"),
  validate(assignTicketSchema),
  async (req: Request, res: any) => {
    const ticketId = parseInt(req.params.id as string);
    const { assignedToId } = req.body;

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    if (assignedToId) {
      const assignee = await prisma.user.findUnique({
        where: { id: assignedToId },
        include: { role: true },
      });

      if (!assignee) {
        return res.status(404).json({ error: "User not found" });
      }

      if (assignee.role.name === "USER") {
        return res.status(400).json({ error: "Cannot assign to USER role" });
      }
    }

    const updated = await prisma.supportTicket.update({
      where: { id: ticketId },
      data: { assignedToId: assignedToId || null },
      include: ticketInclude,
    });

    return res.json({ data: updated });
  },
);

router.patch(
  "/:id/status",
  authenticate,
  requireRoles("MANAGER", "SUPPORT"),
  validate(updateStatusSchema),
  async (req: Request, res: any) => {
    const ticketId = parseInt(req.params.id as string);
    const { status } = req.body;

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    const oldStatusIndex = STATUS_ORDER.indexOf(ticket.status);
    const newStatusIndex = STATUS_ORDER.indexOf(status);

    if (newStatusIndex !== oldStatusIndex + 1) {
      return res.status(400).json({ error: "Invalid status transition" });
    }

    await prisma.ticketStatusLog.create({
      data: {
        ticketId: ticket.id,
        oldStatus: ticket.status,
        newStatus: status as any,
        changedById: req.user!.userId,
      },
    });

    const updated = await prisma.supportTicket.update({
      where: { id: ticketId },
      data: { status: status as any },
      include: ticketInclude,
    });

    return res.json({ data: updated });
  },
);

router.delete(
  "/:id",
  authenticate,
  requireRoles("MANAGER"),
  async (req: Request, res: any) => {
    const ticketId = parseInt(req.params.id as string);

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    await prisma.supportTicket.delete({ where: { id: ticketId } });

    return res.status(204).send();
  },
);
