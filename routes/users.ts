import { Router, type Request } from "express";
import { prisma } from "../lib/db";
import { hashPassword } from "../lib/middleware";
import { authenticate, requireRoles, userInclude } from "../lib/middleware";
import { createUserSchema, validate } from "../lib/validations";

export const router = Router();

router.get("/", authenticate, requireRoles("MANAGER"), async (req: Request, res: any) => {
  const users = await prisma.user.findMany({
    include: userInclude,
  });
  return res.json({ data: users });
});

router.post("/", authenticate, requireRoles("MANAGER"), validate(createUserSchema), async (req: Request, res: any) => {
  const { name, email, password, role } = req.body;
  
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(400).json({ error: "Email already exists" });
  }

  const roleRecord = await prisma.role.findUnique({ where: { name: role } });
  if (!roleRecord) {
    return res.status(400).json({ error: "Invalid role" });
  }

  const hashedPassword = await hashPassword(password);
  
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      roleId: roleRecord.id,
    },
    include: userInclude,
  });

  return res.status(201).json({ data: user });
});
