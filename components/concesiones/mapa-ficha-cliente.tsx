'use client'

import dynamic from 'next/dynamic'
import type { EstadoConcesion } from '@/lib/mapa-data'
import type { SuperposicionExpediente } from '@/lib/sobre-que-esta'
import type { TerritorioExpediente } from '@/lib/territorio-fichas'

const MapaFicha = dynamic(() => import('./mapa-ficha/mapa-ficha'), { ssr: false })

/** El mapa de la ficha: solo en el navegador (Leaflet no se dibuja en el servidor). */
export function MapaFichaCliente({
  codigo,
  nombre,
  hectareas,
  estado,
  center,
  analisis,
  territorio,
}: {
  codigo: string
  nombre: string
  hectareas: number
  estado: EstadoConcesion
  center: [number, number]
  analisis: SuperposicionExpediente | null
  territorio: TerritorioExpediente | null
}) {
  return (
    <MapaFicha
      codigo={codigo}
      nombre={nombre}
      hectareas={hectareas}
      estado={estado}
      center={center}
      analisis={analisis}
      territorio={territorio}
    />
  )
}
