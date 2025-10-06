import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { verifyJWT } from "@/lib/auth"
import VaultClient from "@/components/vault/vault-client"

export default async function VaultPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get("token")?.value
  const user = token ? await verifyJWT(token).catch(() => null) : null
  if (!user) {
    redirect("/login")
  }

  return (
    <main className="min-h-dvh">
      <VaultClient />
    </main>
  )
}
