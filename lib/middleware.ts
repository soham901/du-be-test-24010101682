import { sign, decode, verify } from "jsonwebtoken";
import { type Request } from "express";

export const hashPassword = async (password: string) => {
  return await Bun.password.hash(password);
};

export const verifyPassword = async (password: string, hash: string) => {
  return await Bun.password.verify(password, hash);
};

const JWT_SECRET = "SOHAMS00001";

export const generateToken = async (payload: {
  userId: number;
  email: string;
  role: string;
}): Promise<string> => {
  return sign(payload, JWT_SECRET);
};

export const verifyToken = async (
  token: string,
): Promise<{ userId: number; email: string; role: string } | null> => {
  try {
    verify(token, JWT_SECRET);
    return decode(token) as { userId: number; email: string; role: string };
  } catch {
    return null;
  }
};

export type Role = "MANAGER" | "SUPPORT" | "USER";

declare global {
  namespace Express {
    interface Request {
      user?: { userId: number; email: string; role: string };
    }
  }
}

export const authenticate = async (req: Request, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.substring(7);
  const decoded = await verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ error: "Invalid token" });
  }

  req.user = decoded;
  next();
};

export const requireRoles = (...roles: Role[]) => {
  return (req: Request, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role as Role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
};

export const ticketInclude = {
  createdBy: {
    include: { role: true, password: false, roleId: false, createdAt: false },
  },
  assignedTo: {
    include: { role: true, password: false, roleId: false, createdAt: false },
  },
};

export const userInclude = {
  role: true,
  password: false,
  roleId: false,
};

export const STATUS_ORDER = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
] as const;
export type TicketStatus = (typeof STATUS_ORDER)[number];
