"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import EntryForm, { type Entry } from "./entry-form"
import { KeyBanner } from "./key-banner"
import CryptoJS from "crypto-js"
import { useToast } from "@/hooks/use-toast"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function VaultClient() {
  const { toast } = useToast()
  const { data, mutate, isLoading } = useSWR<{ entries: Entry[] }>("/api/vault", fetcher)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<(Entry & { passwordPlain?: string; notesPlain?: string }) | null>(null)

  const entries = data?.entries || []

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return entries
    return entries.filter((e) => e.title.toLowerCase().includes(q) || e.username.toLowerCase().includes(q))
  }, [entries, query])

  async function refresh() {
    await mutate()
    setSelected(null)
  }

  function decrypt(cipher: string) {
    const key = localStorage.getItem("vault_key") || ""
    if (!key) return ""
    try {
      return CryptoJS.AES.decrypt(cipher, key).toString(CryptoJS.enc.Utf8)
    } catch {
      return ""
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this entry?")) return
    const res = await fetch(`/api/vault/${id}`, { method: "DELETE" })
    if (!res.ok) {
      const d = await res.json().catch(() => ({}))
      toast({ title: "Delete failed", description: d?.error || "Error", variant: "destructive" })
      return
    }
    toast({ title: "Deleted", description: "Entry removed." })
    await refresh()
  }

  async function copyPassword(cipher: string) {
    const plain = decrypt(cipher)
    if (!plain) {
      toast({ title: "Decryption failed", description: "Check your vault key.", variant: "destructive" })
      return
    }
    await navigator.clipboard.writeText(plain)
    toast({ title: "Copied", description: "Password copied (clears in 15s)." })
    setTimeout(async () => {
      try {
        await navigator.clipboard.writeText("")
      } catch {}
    }, 15000)
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    location.href = "/login"
  }

  return (
    <div className="flex flex-col">
      <KeyBanner />
      <div className="mx-auto max-w-6xl px-6 py-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-primary" aria-hidden />
          <span className="font-semibold text-lg">SecurePass Vault</span>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by title or username..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-64"
          />
          <Dialog>
            <DialogTrigger asChild>
              <Button>Add entry</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Entry</DialogTitle>
              </DialogHeader>
              <EntryForm onDone={refresh} />
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={logout}>
            Log out
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading && (
          <Card className="sm:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle>Loading...</CardTitle>
            </CardHeader>
          </Card>
        )}
        {filtered.map((e) => (
          <Card key={e._id}>
            <CardHeader>
              <CardTitle className="truncate">{e.title}</CardTitle>
              <CardDescription className="truncate">{e.username}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              {e.url ? (
                <a
                  className="text-sm underline underline-offset-4 truncate"
                  href={e.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {e.url}
                </a>
              ) : null}
              <div className="flex gap-2">
                <Button size="sm" onClick={() => copyPassword(e.passwordCipher)}>
                  Copy password
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelected({
                          ...e,
                          passwordPlain: decrypt(e.passwordCipher),
                          notesPlain: e.notesCipher ? decrypt(e.notesCipher) : "",
                        })
                      }}
                    >
                      Edit
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Entry</DialogTitle>
                    </DialogHeader>
                    <EntryForm initial={selected || undefined} onDone={refresh} />
                  </DialogContent>
                </Dialog>
                <Button size="sm" variant="destructive" onClick={() => onDelete(e._id!)}>
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!isLoading && filtered.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 text-center text-muted-foreground py-10">
            No entries found. Add one!
          </div>
        )}
      </div>
    </div>
  )
}
