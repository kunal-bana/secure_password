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
    const user = await User.findOne({ email })
    if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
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
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
