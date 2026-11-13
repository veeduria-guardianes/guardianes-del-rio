'use client'

import dynamic from 'next/dynamic'
import type { EstadoConcesion } from '@/lib/mapa-data'

const MiniMapaConcesion = dynamic(() => import('./mini-mapa'), { ssr: false })

export function MiniMapaCliente({
  codigo,
  nombre,
  hectareas,
  estado,
  center,
}: {
  codigo: string
  nombre: string
  hectareas: number
  estado: EstadoConcesion
  center: [number, number]
}) {
  return (
    <MiniMapaConcesion codigo={codigo} nombre={nombre} hectareas={hectareas} estado={estado} center={center} />
  )
}
