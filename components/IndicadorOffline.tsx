'use client'

import { useEffect, useState } from 'react'

export default function IndicadorOffline() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    setOffline(!navigator.onLine)
    const on  = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  if (!offline) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-black text-xs font-medium text-center py-1.5">
      📡 Sem conexão — modo offline ativo
    </div>
  )
}
