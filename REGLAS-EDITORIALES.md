# Reglas editoriales del sitio («la ley»)

Estas reglas rigen **toda página, ficha, lámina, PDF, QR o pieza nueva** que se
agregue a la web, ahora y en la escalada del proyecto. No se saltan sin una
decisión explícita del comité de la veeduría. Nacieron de la asesoría jurídica
preventiva («Revisión jurídica página web.docx», 28-nov-2026) y del modo de
trabajo acordado; su propósito es que el portal sea firme, creíble y difícil de
tumbar por detalles técnicos, sin debilitar la exigencia política por el agua.

## 1. Vigilancia preventiva, nunca daño consumado

- Un cruce en el mapa o un trámite abierto es una **alerta temprana**, no un
  hecho probado ni un daño consumado.
- Se escribe «los mapas permiten ubicar y vigilar dónde puede haber presión
  sobre el agua»; nunca «el agua está destruida / contaminada / perdida».

## 2. El estado de un trámite no es un permiso

- Las etiquetas (solicitud vigente, viabilizada, título otorgado) muestran el
  estado del trámite **según el documento de la ANM o el reporte consultado**.
- Cada bloque con expedientes dice, al menos una vez: la etiqueta **todavía no
  es una licencia ambiental ni un permiso de explotación** — y por ese avance la
  veeduría vigila desde ahora. El listado de `/concesiones` y las fichas ya
  llevan la fórmula; las piezas nuevas la copian.

## 3. Cifras con corte, cálculo y carácter aproximado

- Todo bloque con números cierra con la línea estándar del componente
  [`components/site/nota-corte.tsx`](components/site/nota-corte.tsx):
  **corte de datos · quién calculó y cuándo · hectáreas, porcentajes y
  distancias aproximadas y redondeadas**.
- Nunca se publica una cifra sin su fuente y su fecha. Unificar números y
  fechas entre bloques; si dos cortes difieren, se explica la diferencia.
- Si el bloque solo trae recuentos exactos (no hectáreas ni porcentajes), la última
  frase de la nota se ajusta con `cierre` para no hablar de redondeos que no hubo.

## 4. El IGAC recomienda; el POT y la ley ordenan

- El estudio de vocación de suelos (IGAC, 2009) es una **referencia técnica**: no
  manda, no ordena, no prohíbe por sí solo. Prohibido escribir «el IGAC manda»
  u «orden implícita» sobre este estudio.
- Toda pieza que lo cite incluye el descargo: **no sustituye el POT** — la
  exclusión minera la determinan el POT y la ley, no la zonificación.

## 5. Datos de terceros: tal cual el documento, sin vocería

- Resguardos (Poblazón, Polindara y los demás), juntas de acción comunal,
  acueductos comunitarios, empresas y personas aparecen **tal como figuran en
  los documentos consultados**, sin insinuar faltas sin respaldo.
- La visualización de territorios indígenas o comunitarios es **informativa**:
  nunca implica vocería ni representación de sus autoridades. Toda pieza que
  los muestre lleva la aclaración (ya está en el pie de página y en la tarjeta
  de resguardos de `/vocacion`).
- Nunca se publican rostros ni nombres de personas en las ilustraciones, ni
  puntos exactos de bocatomas o instalaciones (ubicación generalizada por
  seguridad). Sin rostros es regla de seguridad fundada.
- Un documento retocado para reservar firmas o datos (actas, oficios) se publica
  solo si el retoque está **pintado dentro de la imagen**. Un recuadro blanco
  encima solo tapa: el archivo conserva todo lo de abajo y `pdfimages` (gratis)
  lo extrae. Antes de publicarlo, extraer sus imágenes y comprobar que las zonas
  reservadas son blancas; el generador del acta y su prueba lo hacen solos
  (`acta_retocos.js`).

## 6. Exigencias: solicitudes ciudadanas, no fallos

- Las exigencias van **dirigidas a la autoridad competente** («la veeduría
  exige que la ANM y la CRC verifiquen…»), como ejercicio de control social de
  la Ley 850 de 2003 — nunca redactadas como si el portal diera órdenes.
- Leyes, sentencias y conceptos jurídicos se citan como **fundamento**, no como
  decisiones propias ni conceptos vinculantes.

## 7. El dominio solo vive en `lib/sitio.ts`

- Ninguna página, PDF, QR, sticker ni texto para compartir escribe el dominio a
  mano: sale de `SITIO_URL` / `SITIO_DOMINIO`.
- **Prohibido** `guardianesdelrio.org` (servidor ajeno desde el cambio de
  marca) y el URL antiguo de Vercel. Antes de publicar piezas nuevas, escanear:
  `pdftotext archivo.pdf - | grep -i guardianesdelrio` debe salir vacío.
- Los QR siempre apuntan a `somoselrio.org`, enlace estable y único.

## 8. Datos de las personas: mínimo necesario, reserva posible

- Los formularios piden solo lo necesario; el contador público muestra
  **cifras**, nunca nombres, fotos ni sellos con datos personales.
- Todo formulario y canal de contacto menciona: uso solo para contacto y
  seguimiento, no publicación, y la opción de **pedir reserva de identidad o
  retiro** (enlace a `/privacidad`).
- Las fotos de peticiones selladas solo se cuentan; jamás se publican ni se
  comparten.

## 9. Cierre institucional

- El pie de página lleva el cierre institucional, con cinco ideas: portal de
  veeduría ciudadana bajo la Ley 850 de 2003, no son decisiones oficiales, una
  solicitud en trámite no es un permiso para minar, los mapas no hablan en
  nombre de las comunidades, y los datos de contacto se pueden reservar o
  retirar. **En versión corta** (tres frases, decisión del comité del 2-dic-2026:
  ningún sitio lleva un párrafo largo al pie); el texto completo vive en
  `/privacidad`.
- Las piezas imprimibles (láminas, PDFs) llevan una versión compacta del mismo
  párrafo.

## 10. Coherencia entre lo publicado y lo descargable

- Cifras, fechas y pedidos coinciden entre la web, los PDFs descargables y los
  escritos radicados; cuando los cortes difieren, se explica. Antes de publicar
  se revisa la correspondencia (p. ej. el 53 % de LBJ-11441 en `/pacto`,
  `/exigimos`, `/datos` y el manifiesto).
- La propuesta de `/exigimos` se actualiza con cada resultado nuevo verificado
  (cruces, respuestas de las entidades): exigencia nueva = dato nuevo que la
  respalda, citado en el fundamento.

## 11. Qué se publica y qué no

- **Lo interno no se publica**: conceptos jurídicos, documentos de trabajo y
  estrategia de la veeduría no se suben a la web. El concepto jurídico se
  retiró el 29-nov-2026; su argumento público vive en `/evidencia` como texto
  propio, con las normas y sentencias que lo respaldan.
- **Las piezas de campaña entran solo cuando la campaña está activa**. La
  plantilla del derecho de petición se retiró el 29-nov-2026 hasta que la
  campaña de peticiones arranque: se regenera con
  `documentos-proyecto/herramientas/generar_pdfs_campana.py` y el contador
  vive en `lib/datos-campana.ts` (en 0).
- El manifiesto por el agua **sí está publicado** (pieza viva del Pacto, con
  dominio propio desde el 28-nov-2026).

## 12. El agua se recolecta en la parte alta; los ríos no nacen allí

- En la parte alta de Popayán **no nacen los ríos** que abastecen a la ciudad:
  allí se **recolecta el agua** para Popayán y para los acueductos comunitarios.
  El río Cauca no nace en la parte alta ni dentro del municipio.
- Corrección del usuario (5-dic-2026). Pendiente de aplicar en las páginas que
  todavía dicen «donde nacen los ríos» (`/vocacion`) y en frases como «el agua de
  Popayán nace donde piden minar» (portada, galería, `/cerca`).

## Estilo de voz (reglas ya acordadas)

- Las páginas del portal hablan de «la veeduría» en **tercera persona**; botones
  en infinitivo; títulos sin «¿?»; sin jerga ni restos de lenguaje interno.
- **Las noticias las cuenta la propia veeduría** (5-dic-2026): en **primera
  persona plural** («convocamos», «publicamos», «nuestras exigencias») y con
  **lenguaje formal**, sin frases coloquiales. El acta y los documentos citados
  se transcriben tal cual, sin adaptarlos a esa voz.
- **La voz no se mezcla** (corrección del 5-dic-2026): dentro de una misma noticia la
  veeduría nunca se nombra a sí misma en tercera persona. No vale «celebramos… y la
  veeduría firmó»; se escribe «celebramos… y firmamos». En tercera persona aparecen
  solo las demás personas e instituciones.
- El canal de WhatsApp **solo difunde**: escribir o reportar va al correo.
- **Las noticias se escriben para cualquier persona de a pie** (2-dic-2026):
  se cuenta qué pasó como un relato —quiénes estaban, qué dijeron, cómo
  terminó—, cada sigla se escribe la primera vez con su **nombre completo**
  (Plan de Ordenamiento Territorial (POT), Corporación Autónoma Regional del
  Cauca (CRC), Ministerio Público, Agencia Nacional de Minería (ANM)), los
  compromisos se dicen en palabras sencillas; el texto exacto del acta se
  publica en su PDF y no se repite en la página (decisión del 5-dic-2026). Se
  busca enganchar con hechos, no con adjetivos.
- **Las noticias no se atribuyen a medios** (2-dic-2026): nada de «según los
  medios», «informaciones de medios» ni «esta nota se basa en…». Lo que pasó en
  una actividad de la veeduría se cuenta como relato propio; el acta se cita
  como documento.

---
Aplicados el 28-nov-2026 en los commits `7c62b9c` (PDFs con dominio propio),
`c3cd075` (IGAC recomienda), `af94071` (etiquetas de trámite), `9b36a06`
(reserva de identidad), `3332d49` (cierre institucional) y `e49994c` (nota de
corte). El 29-nov-2026: retiro del concepto jurídico y de la plantilla del
derecho de petición, restauración del manifiesto y propuesta de `/exigimos`
actualizada a cuatro niveles con los últimos resultados. El 5-dic-2026: las
noticias pasan a narrarse desde la veeduría, en primera persona plural y con
lenguaje formal, y cada sigla se escribe con su nombre completo. Ese mismo día el
usuario afinó la nota: sin mezclar personas, sin el acta repetida en la página (se
lee en el PDF) y con la precisión de la regla 12. Pendiente de
decisión del comité: descripción del manifiesto en las fichas de territorio,
cédula opcional en el manifiesto impreso, nombre corto/largo unificado en
piezas, totales = filtros de la galería.
