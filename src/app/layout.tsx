import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AnswerBot — منصة الرد الذكي',
  description: 'إدارة محادثات العملاء بالذكاء الاصطناعي',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  )
}
