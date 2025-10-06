import type { NextRequest } from "next/server"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is not set")
}

export type JWTPayload = { sub: string; email: string }

export async function signJWT(payload: JWTPayload) {
  return jwt.sign(payload, JWT_SECRET!, { expiresIn: "7d" })
}

export async function verifyJWT(token: string) {
  return jwt.verify(token, JWT_SECRET!) as JWTPayload
}

export async function getUserFromRequest(req: NextRequest | Request) {
  // Supports both NextRequest and standard Request
  const anyReq = req as any

  // Try NextRequest style cookies first
  let token: string | undefined = anyReq.cookies?.get?.("token")?.value

  // Fallback to standard Cookie header
  if (!token) {
    const cookieHeader = (req as Request).headers.get("cookie") || ""
    const match = cookieHeader
      .split(";")
      .map((s) => s.trim())
      .find((c) => c.startsWith("token="))
    token = match?.split("=")[1]
  }

  if (!token) return null

  try {
    const user = await verifyJWT(token)
    return user
  } catch {
    return null
  }
}

