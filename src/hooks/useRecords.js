import { adminAPI } from '../services/api'
import { useEffect, useState } from 'react'
export default function useRecords(load, stats = false) {
  const [data, set] = useState({ busy: true, rows: [] })
  const [version, reload] = useState(0)
  useEffect(() => {
    if (!load) return
    const controller = new AbortController()
    const { signal } = controller
    set({ busy: true, rows: [] })
    // Delay by one turn so an immediate unmount cancels the request before dispatch.
    const timer = setTimeout(async () => {
      try {
        const [rows, counts] = await Promise.all([
          load(signal),
          stats ? adminAPI.getStats(signal) : null,
        ])
        if (!signal.aborted) set({ rows: rows.data.data, counts: counts?.data.data })
      } catch {
        if (!signal.aborted) set({ rows: [], error: 'Unable to load records. Please try again.' })
      }
    }, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [version, load, stats])
  return { ...data, reload: () => reload((v) => v + 1) }
}
