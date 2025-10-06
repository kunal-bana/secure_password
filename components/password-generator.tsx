"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

const LOOKALIKE = "O0oIl1S5B8G6Z2"

export function PasswordGenerator() {
  const { toast } = useToast()
  const [length, setLength] = useState(16)
  const [upper, setUpper] = useState(true)
  const [lower, setLower] = useState(true)
  const [digits, setDigits] = useState(true)
  const [symbols, setSymbols] = useState(true)
  const [excludeLookalike, setExcludeLookalike] = useState(true)
  const [value, setValue] = useState("")

  const alphabet = useMemo(() => {
    let chars = ""
    if (upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    if (lower) chars += "abcdefghijklmnopqrstuvwxyz"
    if (digits) chars += "0123456789"
    if (symbols) chars += "!@#$%^&*()-_=+[]{};:,.<>?"
    if (excludeLookalike) {
      chars = [...chars].filter((c) => !LOOKALIKE.includes(c)).join("")
    }
    return chars || "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  }, [upper, lower, digits, symbols, excludeLookalike])

  function generate() {
    const arr = new Uint32Array(length)
    crypto.getRandomValues(arr)
    let out = ""
    for (let i = 0; i < length; i++) {
      out += alphabet[arr[i] % alphabet.length]
    }
    setValue(out)
  }

  async function copy() {
    await navigator.clipboard.writeText(value)
    toast({ title: "Copied", description: "Password copied to clipboard (clears in 15s)." })
    setTimeout(async () => {
      try {
        await navigator.clipboard.writeText("")
      } catch {}
    }, 15000)
  }

  useEffect(() => {
    generate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="pw">Generated password</Label>
        <div className="flex items-center gap-2">
          <Input id="pw" value={value} readOnly />
          <Button onClick={generate} variant="secondary">
            Regenerate
          </Button>
          <Button onClick={copy}>Copy</Button>
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Password length: {length}</Label>
        <Slider value={[length]} onValueChange={(v) => setLength(v[0])} min={8} max={32} step={1} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={upper} onCheckedChange={(v) => setUpper(!!v)} /> Uppercase
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={lower} onCheckedChange={(v) => setLower(!!v)} /> Lowercase
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={digits} onCheckedChange={(v) => setDigits(!!v)} /> Numbers
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={symbols} onCheckedChange={(v) => setSymbols(!!v)} /> Symbols
        </label>
        <label className="flex items-center gap-2 text-sm col-span-2">
          <Checkbox checked={excludeLookalike} onCheckedChange={(v) => setExcludeLookalike(!!v)} /> Exclude lookalike
          characters
        </label>
      </div>
    </div>
  )
}
