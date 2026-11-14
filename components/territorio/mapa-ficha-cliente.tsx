'use client'

import dynamic from 'next/dynamic'
import type { FichaTerritorio } from '@/lib/territorio-data'

const MapaFicha = dynamic(() => import('./mapa-ficha'), { ssr: false })

export function MapaFichaCliente({ ficha }: { ficha: FichaTerritorio }) {
  return (
    <MapaFicha
      ficha={{ id: ficha.id, tipo: ficha.tipo, titulo: ficha.titulo, center: ficha.center }}
    />
  )
}
