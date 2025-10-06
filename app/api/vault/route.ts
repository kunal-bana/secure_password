import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import VaultEntry from "@/lib/models/VaultEntry"
import { getUserFromRequest } from "@/lib/auth"

export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  await connectDB()
  const entries = await VaultEntry.find({ owner: user.sub }).sort({ createdAt: -1 })
  return NextResponse.json({ entries })
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  await connectDB()
  const body = await req.json()
  // Expect encrypted fields from client
  const { title, username, passwordCipher, url, notesCipher } = body || {}
  if (!title || !username || !passwordCipher) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }
  const entry = await VaultEntry.create({
    owner: user.sub,
    title,
    username,
    passwordCipher,
    url: url || "",
    notesCipher: notesCipher || "",
  })
  return NextResponse.json({ entry }, { status: 201 })
}
