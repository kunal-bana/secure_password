"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function KeyBanner() {
  const [key, setKey] = useState("")
  const [hasKey, setHasKey] = useState(false)

  useEffect(() => {
    const k = localStorage.getItem("vault_key")
    setHasKey(!!k)
  }, [])

  function save() {
    if (!key) return
    localStorage.setItem("vault_key", key)
    setHasKey(true)
  }

  if (hasKey) return null

  return (
    <div className="bg-secondary border-b">
      <div className="mx-auto max-w-6xl px-6 py-4 grid gap-3 md:flex md:items-end md:justify-between">
        <div className="grid gap-1">
          <h2 className="font-medium">Set your encryption key</h2>
          <p className="text-sm text-muted-foreground">
            This key never leaves your device. Without it, entries cannot be decrypted. Store it safely.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="key" className="sr-only">
            Vault key
          </Label>
          <Input
            id="key"
            type="password"
            placeholder="Enter a strong key"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <Button onClick={save}>Save</Button>
        </div>
      </div>
    </div>
  )
}
