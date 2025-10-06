import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import User from "@/lib/models/User"
import bcrypt from "bcryptjs"
import { signJWT } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 })
    }
    await connectDB()
    const existing = await User.findOne({ email })
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 })
    }
    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({ email, passwordHash: hash })
    const token = await signJWT({ sub: user._id.toString(), email: user.email })
    const res = NextResponse.json({ ok: true })
    res.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch (err: any) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
