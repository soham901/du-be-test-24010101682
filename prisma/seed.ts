import { PrismaClient, RoleEnum } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hashPassword } from "../lib/middleware";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const createRole = async (role: RoleEnum) =>
  await prisma.role.upsert({
    where: { name: role },
    create: {
      name: role,
    },
    update: {},
  });

async function main() {
  const UserRole = await createRole(RoleEnum.USER);
  const ManagerRole = await createRole(RoleEnum.MANAGER);
  const SupportRole = await createRole(RoleEnum.SUPPORT);

  const soham = await prisma.user.upsert({
    where: { email: "soham@easelabs.in" },
    update: {},
    create: {
      email: "soham@easelabs.in",
      name: "Soham",
      role: {
        connect: UserRole,
      },
      password: await hashPassword("Hello@123"),
    },
  });

  const ehsaas = await prisma.user.upsert({
    where: { email: "ehsaas@easelabs.in" },
    update: {},
    create: {
      email: "ehsaas@easelabs.in",
      name: "Ehsaas",
      role: {
        connect: UserRole,
      },
      password: await hashPassword("Hello@123"),
    },
  });

  const tejas = await prisma.user.upsert({
    where: { email: "tejas@easelabs.in" },
    update: {},
    create: {
      email: "tejas@easelabs.in",
      name: "Tejas",
      role: {
        connect: SupportRole,
      },
      password: await hashPassword("Hello@123"),
    },
  });

  const akash = await prisma.user.upsert({
    where: { email: "akash@easelabs.in" },
    update: {},
    create: {
      email: "akash@easelabs.in",
      name: "Akash",
      role: {
        connect: ManagerRole,
      },
      password: await hashPassword("Hello@123"),
    },
  });

  const ticket1 = await prisma.supportTicket.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: "Cannot login to the dashboard",
      description: "I am getting an error when trying to login",
      status: "OPEN",
      priority: "HIGH",
      createdBy: {
        connect: { id: soham.id },
      },
    },
  });

  const ticket2 = await prisma.supportTicket.upsert({
    where: { id: 2 },
    update: {},
    create: {
      title: "Slow page load",
      description: "The dashboard takes too long to load",
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      createdBy: {
        connect: { id: ehsaas.id },
      },
      assignedTo: {
        connect: { id: tejas.id },
      },
    },
  });

  const ticket3 = await prisma.supportTicket.upsert({
    where: { id: 3 },
    update: {},
    create: {
      title: "Feature request: dark mode",
      description: "Please add dark mode support",
      status: "OPEN",
      priority: "LOW",
      createdBy: {
        connect: { id: soham.id },
      },
    },
  });

  const ticket4 = await prisma.supportTicket.upsert({
    where: { id: 4 },
    update: {},
    create: {
      title: "Bug in export function",
      description: "Export to CSV is not working correctly",
      status: "RESOLVED",
      priority: "HIGH",
      createdBy: {
        connect: { id: ehsaas.id },
      },
      assignedTo: {
        connect: { id: tejas.id },
      },
    },
  });

  await prisma.comment.upsert({
    where: { id: 1 },
    update: {},
    create: {
      comment: "I am facing this issue since yesterday",
      ticket: {
        connect: { id: ticket1.id },
      },
      user: {
        connect: { id: soham.id },
      },
    },
  });

  await prisma.comment.upsert({
    where: { id: 2 },
    update: {},
    create: {
      comment: "Looking into this issue now",
      ticket: {
        connect: { id: ticket1.id },
      },
      user: {
        connect: { id: tejas.id },
      },
    },
  });

  await prisma.ticketStatusLog.upsert({
    where: { id: 1 },
    update: {},
    create: {
      oldStatus: "OPEN",
      newStatus: "IN_PROGRESS",
      ticket: {
        connect: { id: ticket2.id },
      },
      changedBy: {
        connect: { id: tejas.id },
      },
    },
  });

  await prisma.ticketStatusLog.upsert({
    where: { id: 2 },
    update: {},
    create: {
      oldStatus: "IN_PROGRESS",
      newStatus: "RESOLVED",
      ticket: {
        connect: { id: ticket4.id },
      },
      changedBy: {
        connect: { id: tejas.id },
      },
    },
  });

  console.log("Seed data populated successfully");
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
