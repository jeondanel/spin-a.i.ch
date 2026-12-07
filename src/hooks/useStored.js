import { useEffect, useState } from 'react'

export default function useStored(key, fallback, normalize = (value) => value) {
  const [value, setValue] = useState(() => {
    try { return normalize(JSON.parse(localStorage.getItem(key)) ?? fallback) } catch { return fallback }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage is optional. */ }
  }, [key, value])
  return [value, setValue]
}
