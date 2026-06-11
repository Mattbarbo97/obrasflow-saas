import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'
import IndicadorOffline from '@/components/IndicadorOffline'

export const metadata: Metadata = {
  title: 'ObrasFlow',
  description: 'Gestão completa de obras civis',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ObrasFlow' },
}

export const viewport: Viewport = {
  themeColor: '#0ea5e9',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-950 text-white antialiased">
        <AuthProvider>
          <IndicadorOffline />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
