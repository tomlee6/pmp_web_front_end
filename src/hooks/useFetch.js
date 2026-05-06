import { useState, useEffect, useCallback } from 'react'

/**
 * Generic data-fetching hook.
 * @param {() => Promise} fn  — function returning an axios promise
 * @param {any[]} deps        — re-run when deps change
 * Returns { data, loading, error, refetch }
 */
export default function useFetch(fn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const run = useCallback(() => {
    setLoading(true)
    setError(null)
    return fn()
      .then(res => setData(res.data?.data ?? res.data))
      .catch(err => setError(err))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    let alive = true
    setLoading(true)
    fn()
      .then(res => { if (alive) setData(res.data?.data ?? res.data) })
      .catch(err => { if (alive) setError(err) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error, refetch: run }
}
