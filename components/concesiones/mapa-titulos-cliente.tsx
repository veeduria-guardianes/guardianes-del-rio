'use client'

import dynamic from 'next/dynamic'

const MapaTitulos = dynamic(() => import('./mapa-titulos'), { ssr: false })

export function MapaTitulosCliente() {
  return <MapaTitulos />
}
