import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/database.js";

export async function register({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    const error = new Error("Email sudah terdaftar.");
    error.status = 409;
    throw error;
  }

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12)
    },
    select: { id: true, name: true, email: true, role: true }
  });

  return { user, token: createToken(user) };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() }
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    const error = new Error("Email atau kata sandi salah.");
    error.status = 401;
    throw error;
  }

  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  return { user: safeUser, token: createToken(safeUser) };
}

function createToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}
