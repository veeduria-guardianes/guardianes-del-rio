'use client'

import { useEffect, useRef, useState } from 'react'
import { endpointIncrementoRef, anonKey } from '@/lib/backend-pacto'

const SALUDOS: Record<string, string> = {
  instagram: 'Llegaste por Instagram 📸',
  tiktok: 'Llegaste por TikTok 🎵',
  wa: 'Llegaste por WhatsApp 💬',
  sticker: 'Llegaste por un sticker 🏞️',
  proximidad: 'Llegaste desde el mapa de cercanía 📍',
  galeria: 'Llegaste desde la galería 🖼️',
}

const REFS_VALIDOS = new Set(Object.keys(SALUDOS))

/**
 * Módulo F: lee ?ref= en el cliente, muestra un saludo discreto de origen
 * y suma 1 al contador agregado (sin cookies, sin IP, sin identificador).
 * Solo funciona una vez por sesión de página (useRef evita duplicados en
 * re-render; sessionStorage evita contar en cada navegación interna).
 */
export function SaludoRef() {
  const [saludo, setSaludo] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  const yaContado = useRef(false)

  useEffect(() => {
    if (yaContado.current) return
    yaContado.current = true

    const ref = new URLSearchParams(window.location.search).get('ref')
    if (!ref || !REFS_VALIDOS.has(ref)) return

    // Evitar doble conteo dentro de la misma sesión del navegador
    const clave = `ref-contado-${ref}`
    if (sessionStorage.getItem(clave)) return
    sessionStorage.setItem(clave, '1')

    setSaludo(SALUDOS[ref])
    setVisible(true)
    setTimeout(() => setVisible(false), 5000)

    // Contador agregado: solo un número por ref, nada individual
    const endpoint = endpointIncrementoRef()
    if (endpoint) {
      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey(),
          Authorization: `Bearer ${anonKey()}`,
        },
        body: JSON.stringify({ ref_param: ref }),
      }).catch(() => {}) // silencioso: si falla, el saludo ya se mostró
    }
  }, [])

  if (!saludo) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-1/2 top-24 z-40 -translate-x-1/2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-surface shadow-lg transition-all duration-500 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'
      }`}
    >
      {saludo}
    </div>
  )
}
