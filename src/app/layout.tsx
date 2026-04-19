import type { Metadata } from 'next'
import Providers from './providers'

export const metadata: Metadata = {
  title: 'TipJarPlus',
  description: 'Sepolia 기반 Web3 Tip 서비스',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
