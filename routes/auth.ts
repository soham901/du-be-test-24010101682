import { Router } from "express";
import { prisma } from "../lib/db";
import { verifyPassword, generateToken } from "../lib/middleware";
import { loginSchema, validate } from "../lib/validations";

export const router = Router();

router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = await generateToken({
    userId: user.id,
    email: user.email,
    role: user.role.name,
  });

  return res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role.name } });
});
