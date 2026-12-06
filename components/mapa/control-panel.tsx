'use client'

import { useId, useState } from 'react'
import {
  ChevronDown,
  Droplets,
  FileCheck2,
  FileClock,
  LandPlot,
  MapPin,
  Pickaxe,
  Search,
  SlidersHorizontal,
  Trees,
  Waves,
  type LucideIcon,
} from 'lucide-react'
import { municipalities, ESTADO_COLOR, type LayerId, type Municipality } from '@/lib/mapa-data'
import { SimboloCapa } from '@/components/mapa/simbolo-capa'
import { CAPA_DE, CAPA_DE_FAMILIA, TEMAS, type IdCapa, type TemaCapa } from '@/lib/capas'
import { HelpTip } from '@/components/site/help-tip'

type FormaBanderin = 'titulo' | 'viabilizada' | 'tramite' | 'espera'

/** Mini-banderín idéntico al del mapa (misma forma y color por estado):
 *  la leyenda muestra exactamente lo que se ve sobre el terreno. Los tonos
 *  claros (ámbar, arena) llevan borde bosque para leerse sobre el papel. */
function Banderin({ color, forma }: { color: string; forma: FormaBanderin }) {
  const borde = color === '#f0b429' || color === '#cbb894' ? '#225130' : '#FFFDF8'
  return (
    <svg width="17" height="24" viewBox="0 0 26 38" aria-hidden="true" className="shrink-0">
      <line x1="4" y1="2" x2="4" y2="36" stroke="#225130" strokeWidth="3" strokeLinecap="round" />
      {forma === 'titulo' && <path d="M7 3 H24 V14 H7 Z" fill={color} stroke={borde} strokeWidth="1.5" />}
      {forma === 'viabilizada' && <path d="M7 3 L24 8.5 L7 14 Z" fill={color} stroke={borde} strokeWidth="1.5" />}
      {forma === 'tramite' && <path d="M7 3 L24 8.5 L7 14 L16.5 8.5 Z" fill={color} stroke={borde} strokeWidth="1.5" />}
      {forma === 'espera' && <circle cx="14.5" cy="8.5" r="6" fill={color} stroke={borde} strokeWidth="1.5" />}
    </svg>
  )
}

const layers: { id: LayerId; label: string; icon: LucideIcon; porQue: string }[] = [
  {
    id: 'rios',
    label: 'Ríos con minería en su cuenca',
    icon: Waves,
    porQue:
      'Los 4 ríos que abastecen a Popayán tienen títulos o solicitudes mineras radicadas sobre sus subcuencas. El Pisojé lleva 5 expedientes y Las Piedras 2 (ANM, catastro minero, nov-2026). Las quebradas menores aparecen al acercar el mapa.',
  },
  {
    id: 'viabilizadas',
    label: 'Solicitudes viabilizadas por la ANM',
    icon: FileCheck2,
    porQue:
      'La ANM encontró viables sus componentes técnico, jurídico, económico y ambiental. No es autorización para minar, pero sí un paso avanzado del trámite (Acta 001/2025).',
  },
  {
    id: 'tramite',
    label: 'Solicitudes en trámite',
    icon: FileClock,
    porQue:
      'Expedientes abiertos ante la ANM que aún no han sido resueltos. Incluye la de 9.277 ha para bauxita (JIT-10451), la más grande del municipio.',
  },
  {
    id: 'otorgados',
    label: 'Títulos mineros vigentes',
    icon: Pickaxe,
    porQue:
      'Derechos ya otorgados por el Estado para explorar y explotar minerales. Tres de ellos están a nombre de la propia Alcaldía de Popayán (Acta 001/2025).',
  },
  {
    id: 'acueductos',
    label: 'Acueductos y captaciones',
    icon: Droplets,
    porQue:
      'Sistemas que abastecen de agua a las comunidades. Ubicación generalizada por seguridad: la veeduría nunca publica puntos exactos de bocatomas.',
  },
  {
    id: 'protegidas',
    label: 'Áreas de interés hídrico',
    icon: Trees,
    porQue:
      'Zonas que la Alcaldía y el Acueducto de Popayán reconocen como de interés para el recurso hídrico (Acta 001/2025). La solicitud LBJ-11441 se traslapa al 53% con estas áreas.',
  },
  {
    id: 'reservas',
    label: 'Reservas forestales (Ley 2ª)',
    icon: Trees,
    porQue:
      'Áreas de protección forestal creadas por la Ley 2ª de 1959. La actividad minera está restringida en ellas: cualquier solicitud exige evaluación a fondo.',
  },
  {
    id: 'zonificacion',
    label: 'Zonificación IGAC — Cauca completo (2,7 MB)',
    icon: Trees,
    porQue:
      'La vocación del suelo de Popayán ya se ve pintada siempre (tonos suaves). Esta opción añade todo el departamento: el 61% del Cauca tiene vocación de protección; 0 hectáreas de vocación minera. Escala departamental, no sustituye el Plan de Ordenamiento Territorial (POT). Dentro del perímetro urbano no se pinta la vocación: ahí se ve la ciudad.',
  },
  {
    id: 'pot',
    label: 'POT — Interés ambiental (Acuerdo 006 de 2002)',
    icon: LandPlot,
    porQue:
      'El Plan de Ordenamiento Territorial de Popayán (POT): la clasificación normativa del suelo. La vocación del IGAC orienta; el POT decide. 11 de las 17 solicitudes mineras tienen la mitad o más de su área sobre la protección del POT. Solo se descarga al encenderlo (1,6 MB).',
  },
  {
    id: 'potMinas',
    label: 'POT — Sitios mineros ya declarados',
    icon: Pickaxe,
    porQue:
      'Los 20 sitios de extracción que el Plan de Ordenamiento ya declara (Acuerdo 006 de 2002): donde el municipio reconoció la minería como uso del suelo.',
  },
]

type ItemDeLeyenda = { label: string; capa?: IdCapa; banderin?: FormaBanderin }

/** La leyenda muestra EXACTAMENTE lo que pinta el mapa: el mismo símbolo de cada
 *  capa (color, trama y estilo de línea) que sale del registro único
 *  (lib/capas.ts). Va en el mismo orden que la lista de capas de las fichas. */
const LEYENDA: { tema: TemaCapa | 'solicitud'; titulo: string; items: ItemDeLeyenda[] }[] = [
  {
    tema: 'solicitud',
    titulo: 'Lo que se solicita',
    items: [
      { label: 'Título vigente — derecho ya concedido para explorar y explotar', banderin: 'titulo' },
      { label: 'Solicitud viabilizada — la ANM la declaró viable, puede avanzar', banderin: 'viabilizada' },
      { label: 'Solicitud en evaluación — expediente abierto ante la ANM', banderin: 'tramite' },
      { label: 'En espera — radicada ante la ANM, aún sin evaluación (ninguna hoy)', banderin: 'espera' },
    ],
  },
  {
    tema: 'agua',
    titulo: 'Agua',
    items: [
      { label: 'Ríos y quebradas — más grueso el río Cauca', capa: 'rios' },
      { label: 'Áreas de interés hídrico — reconocidas por Alcaldía y Acueducto (geometría de referencia)', capa: 'area-interes' },
      { label: 'Acueductos y captaciones — círculo de ubicación generalizada, nunca un punto exacto', capa: 'acueducto' },
    ],
  },
  {
    tema: 'suelo',
    titulo: 'Vocación del suelo (IGAC, 2009)',
    items: (['proteccion', 'recuperacion', 'agua', 'colectivos', 'agropecuaria'] as const).map((familia) => ({
      label: CAPA_DE[CAPA_DE_FAMILIA[familia]].nombre,
      capa: CAPA_DE_FAMILIA[familia],
    })),
  },
  {
    tema: 'proteccion',
    titulo: 'Protección',
    items: [{ label: 'Reserva Forestal Central (Ley 2ª de 1959) — minería restringida por ley', capa: 'reserva' }],
  },
  {
    tema: 'territorio',
    titulo: 'Territorio',
    items: [
      { label: 'Casco urbano de Popayán', capa: 'ciudad' },
      { label: 'Límite municipal de Popayán', capa: 'limite' },
    ],
  },
  {
    tema: 'territorio',
    titulo: 'POT de Popayán (Acuerdo 006 de 2002)',
    items: [
      { label: 'Protección — conservación activa, recuperación, páramo, ríos y cuenca de Las Piedras', capa: 'pot-proteccion' },
      { label: 'Suelo productivo — pecuario, agrícola y sin uso', capa: 'pot-productivo' },
      { label: 'Áreas mineras', capa: 'pot-mineros' },
      { label: 'Zona urbana y poblados', capa: 'pot-urbano' },
      { label: 'Sitios de extracción ya declarados', capa: 'pot-sitios' },
    ],
  },
]

const COLOR_DEL_BANDERIN: Record<FormaBanderin, string> = {
  titulo: ESTADO_COLOR['Título vigente'],
  viabilizada: ESTADO_COLOR.Viabilizada,
  tramite: ESTADO_COLOR['Solicitud vigente'],
  espera: ESTADO_COLOR['En espera'],
}

type ControlPanelProps = {
  activeLayers: Record<LayerId, boolean>
  onToggle: (id: LayerId) => void
  onGoTo: (municipality: Municipality) => void
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

export function ControlPanel({ activeLayers, onToggle, onGoTo }: ControlPanelProps) {
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState<string | null>(null)
  const [abiertoMovil, setAbiertoMovil] = useState(false)
  const searchId = useId()

  const matches = municipalities.filter((m) => normalize(m.name).includes(normalize(query)))

  function go(m: Municipality) {
    setCurrent(m.name)
    setQuery(m.name)
    onGoTo(m)
  }

  return (
    <aside
      aria-label="Controles del mapa"
      className="flex flex-col border-line bg-surface lg:overflow-y-auto lg:border-r"
    >
      {/* En móvil el panel se pliega para que el mapa sea protagonista;
          en escritorio (lg+) siempre está visible. */}
      <button
        type="button"
        onClick={() => setAbiertoMovil((v) => !v)}
        aria-expanded={abiertoMovil}
        aria-controls="panel-controles-mapa"
        className="flex h-12 w-full items-center justify-between gap-2 border-b border-line px-5 text-sm font-semibold text-forest transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-teal lg:hidden"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-teal" aria-hidden="true" />
          Capas, leyenda y búsqueda
        </span>
        <ChevronDown
          className={`size-4 text-ink-soft transition-transform ${abiertoMovil ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <div
        id="panel-controles-mapa"
        className={`${abiertoMovil ? 'flex' : 'hidden'} flex-col gap-8 p-6 pt-4 lg:flex lg:p-6`}
      >
      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
          <HelpTip termino="Capas">
            Información que se muestra sobre el mapa. Cada capa es un tipo de dato:
            minero, hídrico o de protección.
          </HelpTip>
        </legend>
        <ul className="flex flex-col gap-2">
          {layers.map(({ id, label, icon: Icon, porQue }) => (
            <li key={id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-teal">
                <input
                  type="checkbox"
                  checked={activeLayers[id]}
                  onChange={() => onToggle(id)}
                  className="size-[18px] shrink-0 cursor-pointer accent-teal"
                />
                <Icon className="size-[18px] shrink-0 text-teal" strokeWidth={1.75} aria-hidden="true" />
                <span className="text-[15px] font-medium text-forest">{label}</span>
              </label>
              {activeLayers[id] && (
                <p className="ml-9 mr-2 mt-0.5 text-xs leading-relaxed text-ink-soft">
                  {porQue}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-xs leading-relaxed text-ink-soft">
          La geometría de las 17 solicitudes es la capa oficial de la
          ANM (9-nov-2026). Los 19 títulos vigentes aparecerán en el mapa cuando el
          catastro minero haga públicos sus polígonos. Las reservas forestales, el
          límite municipal y la zonificación son capas oficiales del IGAC.
          La zonificación de tierras es un estudio de vocación a escala
          departamental (2009): no sustituye el Plan de Ordenamiento Territorial (POT). Las capas
          del POT
          (Acuerdo 006 de 2002) salen del sistema de información geográfica municipal.
        </p>
      </fieldset>

      <section aria-labelledby="leyenda-title">
        <h2
          id="leyenda-title"
          className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
        >
          Leyenda
        </h2>
        <div className="rounded-xl border border-line bg-paper p-4">
          {LEYENDA.map((grupo) => (
            <section key={grupo.tema} aria-label={grupo.titulo} className="mb-4 last:mb-0">
              <h3 className="mb-2 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
                {grupo.titulo}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {grupo.items.map((item) => (
                  <li key={item.label} data-capa={item.capa} className="flex items-center gap-3 text-sm leading-snug text-forest">
                    <span className="flex w-[58px] shrink-0 justify-center" aria-hidden="true">
                      {item.capa ? (
                        <SimboloCapa capa={item.capa} />
                      ) : (
                        <Banderin color={COLOR_DEL_BANDERIN[item.banderin ?? 'tramite']} forma={item.banderin ?? 'tramite'} />
                      )}
                    </span>
                    {item.label}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby={`${searchId}-title`}>
        <h2
          id={`${searchId}-title`}
          className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
        >
          Buscar municipio o corregimiento
        </h2>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          />
          <label htmlFor={searchId} className="sr-only">
            Nombre del municipio
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder="Ej. Santa Bárbara"
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value)
              setCurrent(null)
            }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return
              if (matches[0]) go(matches[0])
            }}
            className="h-11 w-full rounded-full border border-line bg-paper pl-9 pr-4 text-[15px] text-forest placeholder:text-ink-soft/70 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25"
          />
        </div>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Municipios">
          {matches.map((m) => (
            <li key={m.name}>
              <button
                type="button"
                onClick={() => go(m)}
                aria-pressed={current === m.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-forest transition-colors hover:border-teal hover:text-teal aria-pressed:border-teal aria-pressed:bg-teal aria-pressed:text-surface"
              >
                <MapPin className="size-3.5" aria-hidden="true" />
                {m.name}
              </button>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="text-sm text-ink-soft">No hay municipios con ese nombre en la cuenca.</li>
          )}
        </ul>
      </section>
      </div>
    </aside>
  )
}
