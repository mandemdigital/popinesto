import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PopiNesto — Pronađi svoje mesto',
  description: 'Otkrij najbolje kafiće u Beogradu. Pronađi atmosferu koja ti prija i rezerviši svoj sto.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="sr"><body>{children}</body></html>
}
