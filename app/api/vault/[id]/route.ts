import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import VaultEntry from "@/lib/models/VaultEntry"
import { getUserFromRequest } from "@/lib/auth"

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  await connectDB()
  const body = await req.json()
  const { title, username, passwordCipher, url, notesCipher } = body || {}
  const updated = await VaultEntry.findOneAndUpdate(
    { _id: params.id, owner: user.sub },
    { title, username, passwordCipher, url, notesCipher },
    { new: true },
  )
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ entry: updated })
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  await connectDB()
  const deleted = await VaultEntry.findOneAndDelete({ _id: params.id, owner: user.sub })
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
