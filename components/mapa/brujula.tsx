'use client'

/**
 * Brújula de norte para los mapas de la web (compartida): grande y legible
 * desde el celular. Se ubica en la esquina superior derecha del mapa.
 */
import { useEffect } from 'react'
import L from 'leaflet'
import { useMap } from 'react-leaflet'

export function BrujulaNorte() {
  const map = useMap()
  useEffect(() => {
    const control = new L.Control({ position: 'topright' })
    control.onAdd = () => {
      const div = L.DomUtil.create('div', 'brujula-norte')
      div.setAttribute('role', 'img')
      div.setAttribute('aria-label', 'Brújula: la flecha naranja apunta al norte')
      div.innerHTML = `<svg width="54" height="54" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="25" fill="#FFFDF8" stroke="#366f77" stroke-width="3"/>
        <path d="M28 7 L35 33 L28 28.5 L21 33 Z" fill="#df5e1d"/>
        <path d="M28 49 L35 33 L28 37.5 L21 33 Z" fill="#366f77" opacity="0.45"/>
        <text x="28" y="22" text-anchor="middle" font-size="13" font-weight="800" fill="#225130" font-family="system-ui">N</text>
      </svg>`
      return div
    }
    control.addTo(map)
    return () => {
      control.remove()
    }
  }, [map])
  return null
}
