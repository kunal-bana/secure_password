"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import CryptoJS from "crypto-js"
import { useToast } from "@/hooks/use-toast"
import { PasswordGenerator } from "@/components/password-generator"

export type Entry = {
  _id?: string
  title: string
  username: string
  url?: string
  passwordCipher: string
  notesCipher?: string
}

export default function EntryForm({
  initial,
  onDone,
}: {
  initial?: Partial<Entry & { passwordPlain?: string; notesPlain?: string }>
  onDone?: () => void
}) {
  const { toast } = useToast()
  const [title, setTitle] = useState(initial?.title || "")
  const [username, setUsername] = useState(initial?.username || "")
  const [url, setUrl] = useState(initial?.url || "")
  const [passwordPlain, setPasswordPlain] = useState(initial?.passwordPlain || "")
  const [notesPlain, setNotesPlain] = useState(initial?.notesPlain || "")

  useEffect(() => {
    setTitle(initial?.title || "")
    setUsername(initial?.username || "")
    setUrl(initial?.url || "")
    setPasswordPlain(initial?.passwordPlain || "")
    setNotesPlain(initial?.notesPlain || "")
  }, [initial?._id])

  async function submit() {
    const key = localStorage.getItem("vault_key")
    if (!key) {
      toast({ title: "No encryption key", description: "Set your vault key first.", variant: "destructive" })
      return
    }
    const payload = {
      title, // title/username can be stored plaintext or encrypted; here we keep readable labels
      username,
      url,
      passwordCipher: CryptoJS.AES.encrypt(passwordPlain, key).toString(),
      notesCipher: notesPlain ? CryptoJS.AES.encrypt(notesPlain, key).toString() : "",
    }
    const res = await fetch(initial?._id ? `/api/vault/${initial._id}` : "/api/vault", {
      method: initial?._id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      toast({ title: "Save failed", description: data?.error || "Error", variant: "destructive" })
      return
    }
    toast({ title: "Saved", description: "Entry saved successfully." })
    onDone?.()
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. GitHub" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. jane@doe.com"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="url">URL</Label>
        <Input id="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <div className="flex gap-2">
          <Input
            id="password"
            type="password"
            value={passwordPlain}
            onChange={(e) => setPasswordPlain(e.target.value)}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              // simple strong suggestion from generator
              const generateRandom = () => {
                const arr = new Uint32Array(20)
                crypto.getRandomValues(arr)
                const alphabet =
                  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{};:,.<>?"
                return Array.from(arr)
                  .map((n) => alphabet[n % alphabet.length])
                  .join("")
              }
              setPasswordPlain(generateRandom())
            }}
          >
            Suggest
          </Button>
        </div>
        <div className="rounded-md border p-3">
          <PasswordGenerator />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" rows={4} value={notesPlain} onChange={(e) => setNotesPlain(e.target.value)} />
      </div>
      <div className="flex justify-end">
        <Button onClick={submit}>{initial?._id ? "Update" : "Add entry"}</Button>
      </div>
    </div>
  )
}
