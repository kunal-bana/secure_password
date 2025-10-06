"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PasswordGenerator } from "@/components/password-generator"
import { ThemeToggle } from "@/components/theme-toggle"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()
  return (
    <main className="min-h-dvh flex flex-col">
      <header className="border-b">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary" aria-hidden />
            <span className="font-semibold text-lg">SecurePass Vault</span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button variant="ghost" onClick={() => router.push("/login")}>
              Log in
            </Button>
            <Button onClick={() => router.push("/register")}>Get started</Button>
          </div>
        </div>
      </header>

      <section className="flex-1">
        <div className="mx-auto max-w-6xl px-6 py-16 grid gap-12 md:grid-cols-2 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-semibold text-balance">
              Generate and store passwords, privately.
            </h1>
            <p className="mt-4 text-muted-foreground text-pretty">
              Client-side AES encryption means your passwords never leave your device in plaintext. A clean, fast vault
              to add, search, edit, and copy credentials.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <Button asChild>
                <Link href="/register">Create your vault</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/vault">Open vault</Link>
              </Button>
            </div>
            <ul className="mt-8 grid gap-3 text-sm text-muted-foreground">
              <li>• Client-side AES encryption (crypto-js)</li>
              <li>• JWT auth with HttpOnly cookies</li>
              <li>• MongoDB + Mongoose</li>
              <li>• Responsive UI with light/dark mode</li>
            </ul>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h2 className="font-medium mb-3">Try the Password Generator</h2>
            <PasswordGenerator />
            <p className="mt-3 text-xs text-muted-foreground">Generated passwords are never sent to any server.</p>
          </div>
        </div>
      </section>
    </main>
  )
}
