'use client'

import { useEffect, useState } from 'react'

export function useEhDesktop(): boolean {
  const [ehDesktop, setEhDesktop] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('force') === 'mobile') { setEhDesktop(false); return }

    const ua = navigator.userAgent.toLowerCase()
    const isMobile = /android|iphone|ipad|ipod|mobile|tablet/i.test(ua)
    setEhDesktop(!isMobile)
  }, [])

  return ehDesktop
}
