'use client'

import dynamic from 'next/dynamic'

export const VocacionCliente = dynamic(() => import('./vocacion-app').then((m) => m.VocacionApp), {
  ssr: false,
  loading: () => (
    <p className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-ink-soft">
      Cargando el mapa de la vocación…
    </p>
  ),
})
