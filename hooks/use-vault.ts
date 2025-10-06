import useSWR from "swr"
import type { Entry } from "@/components/vault/entry-form"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useVault() {
  const { data, error, isLoading, mutate } = useSWR<{ entries: Entry[] }>("/api/vault", fetcher)
  return {
    entries: data?.entries || [],
    isLoading,
    isError: !!error,
    mutate,
  }
}
