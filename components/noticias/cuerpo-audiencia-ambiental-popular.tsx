import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, FileDown, FileText, Play } from 'lucide-react'
import { GaleriaFotos } from '@/components/noticias/galeria-fotos'
import { NotaCorte } from '@/components/site/nota-corte'
import {
  ACTA,
  ACTA_PDF,
  CONSIGNA,
  CONTEXTO,
  EN_PALABRAS_SIMPLES,
  FOTOS,
  FOTOS_EN_FACEBOOK,
  LO_QUE_SE_DIJO,
  QUE_SIGUE,
  TEXTO,
  VIDEO,
} from '@/lib/noticias/audiencia-ambiental-popular'

const BOTON_PRINCIPAL =
  'inline-flex h-12 items-center gap-2 rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember'
const BOTON_SECUNDARIO =
  'inline-flex h-12 items-center gap-2 rounded-full border-2 border-teal px-6 font-semibold text-teal transition-colors hover:bg-teal hover:text-surface'
const NUMERO = 'grid size-7 shrink-0 place-items-center rounded-full bg-mist font-display text-sm font-semibold text-teal'

/** Una lista numerada con el estilo de la noticia. */
function Numerados({ textos }: { textos: string[] }) {
  return (
    <ol className="mt-4 space-y-3">
      {textos.map((texto, j) => (
        <li key={j} className="flex gap-3 leading-relaxed text-forest">
          <span className={NUMERO} aria-hidden="true">
            {j + 1}
          </span>
          <p>{texto}</p>
        </li>
      ))}
    </ol>
  )
}

/**
 * El cuerpo de la noticia de la Audiencia Ambiental Popular, para cualquier
 * lector: qué pasó ya lo dijo el resumen de arriba (no se repite); aquí van la
 * consigna y el día en imágenes, lo que se dijo, los compromisos en palabras
 * sencillas, el compromiso común, su seguimiento y las firmas; al final el PDF
 * del acta. La voz es la de la veeduría, en primera persona plural y registro
 * formal. Todo sale de lib/noticias/audiencia-ambiental-popular.ts y del acta
 * en JSON. El texto exacto del acta no se repite en la página: vive en el PDF
 * (orden del usuario del 5-dic-2026).
 * No usa estado: sirve en el servidor.
 */
export function CuerpoAudienciaAmbientalPopular() {
  return (
    <div className="mt-8 space-y-10">
      <blockquote className="border-l-4 border-ember pl-4 font-display text-xl leading-snug text-forest md:text-2xl">
        «{CONSIGNA.texto}»
        <footer className="mt-2 font-sans text-sm leading-relaxed text-ink-soft">— {CONSIGNA.quien}</footer>
      </blockquote>

      <section aria-labelledby="dia-title">
        <h2 id="dia-title" className="text-3xl">
          El día de la audiencia
        </h2>
        {/* La portada vive en la web: no se carga nada de Facebook hasta que la persona decide abrir el video. */}
        <a
          href={VIDEO.enlace}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={VIDEO.aria}
          className="group relative mt-5 block overflow-hidden rounded-2xl border border-line bg-forest focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
        >
          <Image
            src={VIDEO.portada.src}
            width={VIDEO.portada.ancho}
            height={VIDEO.portada.alto}
            alt=""
            sizes="(min-width: 760px) 680px, 100vw"
            className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute inset-0 bg-linear-to-t from-forest/75 via-forest/10 to-forest/20" aria-hidden="true" />
          <span className="absolute left-4 top-4 rounded-full bg-forest/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-surface">
            {VIDEO.sello}
          </span>
          <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
            <span className="grid size-16 place-items-center rounded-full bg-surface text-forest shadow-lg transition-transform duration-200 group-hover:scale-105">
              <Play className="ml-1 size-7 fill-current" />
            </span>
          </span>
          <span className="absolute bottom-4 right-4 rounded-full bg-surface/95 px-3 py-1 font-display text-sm font-semibold text-forest">
            {VIDEO.duracion}
          </span>
        </a>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{VIDEO.texto}</p>

        <h3 className="mt-8 text-xl font-semibold text-forest">En imágenes</h3>
        <GaleriaFotos fotos={FOTOS} enlacePublicacion={FOTOS_EN_FACEBOOK} />
      </section>

      <section aria-labelledby="dijo-title" className="rounded-2xl border border-line bg-surface p-6 md:p-8">
        <h2 id="dijo-title" className="text-2xl">
          Lo que se dijo en la audiencia
        </h2>
        <p className="mt-3 leading-relaxed text-ink-soft">Además de los compromisos del acta, escuchamos estas ideas:</p>
        <ul className="mt-5 space-y-4">
          {LO_QUE_SE_DIJO.map(({ titulo, texto }) => (
            <li key={titulo} className="flex gap-3 leading-relaxed text-forest">
              <span className="mt-2.5 size-2 shrink-0 rounded-full bg-ember" aria-hidden="true" />
              <p>
                <strong>{titulo}.</strong> {texto}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sencillo-title">
        <h2 id="sencillo-title" className="text-3xl">
          Los compromisos
        </h2>
        <p className="mt-3 leading-relaxed text-ink-soft">{TEXTO.sencillo}</p>
        <div className="mt-6 space-y-6">
          {EN_PALABRAS_SIMPLES.map(({ id, para, quienEs, puntos }) => (
            <article
              key={id}
              aria-labelledby={`sencillo-${id}`}
              className="rounded-2xl border border-line bg-surface p-6 md:p-8"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-teal">
                {puntos.length} {puntos.length === 1 ? 'compromiso' : 'compromisos'}
              </p>
              <h3 id={`sencillo-${id}`} className="mt-2 text-xl font-semibold text-forest">
                {para}
              </h3>
              {quienEs && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{quienEs}</p>}
              <Numerados textos={puntos} />
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="comun-title" className="rounded-2xl bg-mist p-6 md:p-8">
        <h2 id="comun-title" className="text-2xl">
          El compromiso común
        </h2>
        <p className="mt-3 leading-relaxed text-forest">{TEXTO.compromisoComun}</p>
        <blockquote className="mt-4 border-l-4 border-ember pl-4 font-display text-lg leading-snug text-forest">
          <p>«{ACTA.cierre.introduccion}</p>
          <p className="mt-2">{ACTA.cierre.compromiso}»</p>
        </blockquote>
      </section>

      <section aria-labelledby="sigue-title" className="rounded-2xl border border-line bg-surface p-6 md:p-8">
        <h2 id="sigue-title" className="text-2xl">
          El seguimiento a los compromisos
        </h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          Así quedó trazado en el acta como resultado de la audiencia pública.
        </p>
        <ol className="mt-6 space-y-5">
          {QUE_SIGUE.map(({ titulo, texto }, j) => (
            <li key={titulo} className="flex gap-4">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-ember font-display text-base font-semibold text-surface"
                aria-hidden="true"
              >
                {j + 1}
              </span>
              <div>
                <p className="font-semibold leading-snug text-forest">{titulo}</p>
                <p className="mt-1 leading-relaxed text-forest">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="firmas-title">
        <h2 id="firmas-title" className="text-3xl">
          Las firmas del acta
        </h2>
        {TEXTO.firmas.map((p) => (
          <p key={p} className="mt-3 leading-relaxed text-forest">
            {p}
          </p>
        ))}
      </section>

      <section
        aria-labelledby="documento-title"
        className="rounded-2xl border-2 border-teal/30 bg-surface p-6 md:p-8"
      >
        <div className="grid gap-6 sm:grid-cols-[minmax(0,170px)_1fr]">
          {/* Enlaces a un archivo, no a una página: con el enlace interno de Next el
              navegador pedía el PDF «por adelantado» y en producción daba 404. */}
          <a
            href={ACTA_PDF.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Leer el acta completa (PDF, se abre en otra pestaña)"
            className="block overflow-hidden rounded-xl border border-line transition-shadow hover:shadow-md"
          >
            <Image
              src={ACTA_PDF.miniatura.src}
              width={ACTA_PDF.miniatura.ancho}
              height={ACTA_PDF.miniatura.alto}
              alt="Primera página del acta: nuestro encabezado, el título y los primeros compromisos, con una firma reservada"
              className="h-full w-full object-cover object-top"
            />
          </a>
          <div>
            <h2 id="documento-title" className="text-2xl">
              Leer el acta completa
            </h2>
            <p className="mt-2 leading-relaxed text-ink-soft">{TEXTO.documento}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={ACTA_PDF.href} target="_blank" rel="noopener noreferrer" className={BOTON_PRINCIPAL}>
                <FileText className="size-5" aria-hidden="true" />
                Leer el acta (PDF)
              </a>
              <a
                href={ACTA_PDF.href}
                download
                aria-label={`Descargar el acta en PDF (${ACTA_PDF.tamano})`}
                className={BOTON_SECUNDARIO}
              >
                <FileDown className="size-5" aria-hidden="true" />
                <span className="whitespace-nowrap">Descargar · {ACTA_PDF.tamano}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="contexto-title">
        <h2 id="contexto-title" className="text-3xl">
          Antecedentes y contexto
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {CONTEXTO.map(({ href, titulo, texto }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex h-full flex-col gap-2 rounded-xl border border-teal/15 bg-surface p-5 transition-colors hover:border-teal/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
              >
                <span className="font-display text-lg text-forest">{titulo}</span>
                <span className="text-sm leading-relaxed text-ink-soft">{texto}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-teal">
                  Ver
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div>
        {/* Nota de corte estándar (regla 3): el número de compromisos sale de contar el acta, y es exacto. */}
        <NotaCorte corte={TEXTO.corte} calculo={TEXTO.calculo} cierre={TEXTO.cierreCorte} />
      </div>
    </div>
  )
}
