import { Router, type Request } from "express";
import { prisma } from "../lib/db";
import { authenticate } from "../lib/middleware";
import { createCommentSchema, updateCommentSchema, validate } from "../lib/validations";

export const router = Router({ mergeParams: true });

const canAccessTicket = async (req: Request, res: any, next: any) => {
  const ticketId = parseInt(req.params.id as string);
  
  const ticket = await prisma.supportTicket.findUnique({ 
    where: { id: ticketId },
  });
  
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found" });
  }
  
  const { user } = req;
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  
  if (user.role === "MANAGER") {
    return next();
  }
  
  if (user.role === "SUPPORT" && ticket.assignedToId === user.userId) {
    return next();
  }
  
  if (user.role === "USER" && ticket.createdById === user.userId) {
    return next();
  }
  
  return res.status(403).json({ error: "Forbidden" });
};

router.get("/:id/comments", authenticate, canAccessTicket, async (req: Request, res: any) => {
  const ticketId = parseInt(req.params.id as string);
  
  const comments = await prisma.comment.findMany({
    where: { ticketId },
    include: { user: { include: { role: true } } },
    orderBy: { createdAt: "asc" },
  });
  
  return res.json({ data: comments });
});

router.post("/:id/comments", authenticate, canAccessTicket, validate(createCommentSchema), async (req: Request, res: any) => {
  const ticketId = parseInt(req.params.id as string);
  const { comment } = req.body;
  
  const newComment = await prisma.comment.create({
    data: {
      comment,
      ticketId,
      userId: req.user!.userId,
    },
    include: { user: { include: { role: true } } },
  });
  
  return res.status(201).json({ data: newComment });
});

router.patch("/:commentId", authenticate, validate(updateCommentSchema), async (req: Request, res: any) => {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });
  const commentId = parseInt(req.params.commentId as string);
  const { comment } = req.body;
  
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  
  if (!existing) {
    return res.status(404).json({ error: "Comment not found" });
  }
  
  if (req.user!.role !== "MANAGER" && existing.userId !== req.user!.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }
  
  const updated = await prisma.comment.update({
    where: { id: commentId },
    data: { comment },
    include: { user: { include: { role: true } } },
  });
  
  return res.json({ data: updated });
});

router.delete("/:commentId", authenticate, async (req: Request, res: any) => {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });
  const commentId = parseInt(req.params.commentId as string);
  
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  
  if (!existing) {
    return res.status(404).json({ error: "Comment not found" });
  }
  
  if (req.user!.role !== "MANAGER" && existing.userId !== req.user!.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }
  
  await prisma.comment.delete({ where: { id: commentId } });
  
  return res.status(204).send();
});
