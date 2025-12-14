import { NextRequest } from "next/server"
import jwt from "jsonwebtoken"
import { prisma } from "./db"

export interface Session {
  userId: string
  email: string
  name: string
}

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-change-in-production"

export function generateToken(payload: { userId: string; email: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" })
}

export function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string }
    return decoded
  } catch (error) {
    return null
  }
}

export async function getSessionFromRequest(request: NextRequest): Promise<Session | null> {
  const token = request.cookies.get("token")?.value

  if (!token) {
    return null
  }

  const decoded = verifyToken(token)
  if (!decoded) {
    return null
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, email: true, name: true },
  })

  if (!user) {
    return null
  }

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
  }
}

export async function getServerSession(): Promise<Session | null> {
  const { cookies } = await import("next/headers")
  const token = (await cookies()).get("token")?.value

  if (!token) {
    return null
  }

  const decoded = verifyToken(token)
  if (!decoded) {
    return null
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, email: true, name: true },
  })

  if (!user) {
    return null
  }

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
  }
}

