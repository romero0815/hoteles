# Plataforma de hoteles: análisis de `rstaurante` y arquitectura propuesta

- **Fecha:** 2026-11-30
- **Estado:** aprobada por el propietario el 2026-11-30; fase 1 implementada (ver [README.md](README.md)). `rstaurante` no se ha modificado.
- **Base analizada:** `D:\Emprendimientos\rstaurante`, commit `e59a83b` (milestone 5 cerrado).

**Decisiones ya tomadas por el propietario (2026-11-30):**

| Tema | Decisión |
| --- | --- |
| Alcance | Un hotel por instancia, como `rstaurante` |
| CMS y base de datos | Después. La fase 1 es solo Next.js con datos dummy en TypeScript |
| Mercado | Español e inglés; precios en pesos colombianos (COP) sin decimales |

**Propuesta en breve.** Conservar el stack web, el sistema de idiomas, SEO, accesibilidad, estilos, tests y CI de `rstaurante`. Dejar Payload y PostgreSQL para la fase 2. Construir desde cero el motor de reservas, que no tiene equivalente en `rstaurante` porque su web pública es de solo lectura. Un cambio estructural hace posible conectar el CMS después sin rehacer páginas: **tipos de dominio propios** en lugar de los tipos generados por Payload.

**Cómo se ha verificado.** Se leyeron el código, la configuración y la documentación. No se ejecutaron tests, build ni servidor: habrían escrito archivos en el proyecto original. Las cifras de calidad que el README declara (Lighthouse, tests en verde) se citan como declaradas, no como comprobadas.

---

## 1. Resumen de la arquitectura actual

### 1.1 Qué es

Un **monolito modular**: una sola aplicación Next.js que contiene la web pública, el panel de administración y la API, con Payload CMS en el mismo proceso. Cada restaurante es un despliegue independiente con su propia base de datos (ADR-0002).

Milestones M0–M5 cerrados. Pendientes: M6 (branding) y M7 (despliegue y demo).

### 1.2 Stack

| Pieza | Versión | Uso |
| --- | --- | --- |
| Next.js (App Router) | 16.4.6 | Web, API y hosting de Payload |
| React | 19.2.9 | Server Components por defecto |
| TypeScript | 5.9.3, `strict` | `any` es error de lint |
| Payload CMS | 3.94.1 | Panel, autenticación, validación, accesos, REST. GraphQL desactivado |
| PostgreSQL | 17 | Docker en local; Supabase previsto en producción |
| Tailwind CSS | 4.3.5 | Solo la web pública; tokens con `@theme` |
| Vitest | 4.1.12 | Unitarios e integración |
| Playwright + axe | 1.65.1 / 4.14.1 | E2E y accesibilidad |
| Node / pnpm | 24.22.3 / 11.20.0 | Versiones exactas y lockfile |

No hay librería de componentes, de estado, de formularios, de i18n ni de fechas.

### 1.3 Capas

| Capa | Dónde | Responsabilidad |
| --- | --- | --- |
| Rutas | `src/app/(frontend)/[locale]` | Leen datos, preparan props y componen secciones |
| UI | `src/components`, `components/sections` | Presentación; reciben datos preparados |
| Consultas | `src/lib/content` | Única puerta de la web a los datos. Lee como visitante anónimo (`overrideAccess: false`) y memoiza con `cache` de React |
| Lógica pura | `src/lib/*.ts` | Precios, horarios, enlaces, SEO, JSON-LD, validadores. Testeable sin base de datos |
| Dominio | `collections`, `globals`, `access`, `fields`, `hooks` | Esquema, reglas, permisos y efectos, en configuración de Payload |
| Persistencia | `migrations`, PostgreSQL, S3 o disco | Migraciones versionadas |

### 1.4 Frontend

- **Rutas públicas:** `/{es|en}` y `/{es|en}/menu`. `/` redirige a `/es`.
- **Estado:** no hay estado de cliente. `useState`, contextos y acciones de servidor propias no aparecen en el código. Los únicos componentes cliente son `MainNav`, `LanguageSwitcher` y las páginas de error/404.
- **Portada:** secciones en orden fijo; las que no tienen contenido no se dibujan.
- **Estilos:** 8 tokens de color semánticos en `globals.css`. Los componentes usan tokens, salvo `white` sobre la imagen principal y WhatsApp. Sin fuentes web.
- **Responsive:** grids por breakpoints; E2E comprueba que no haya scroll horizontal.

### 1.5 Backend

No hay controladores ni servicios propios: Payload genera REST en `/api` y el panel en `/admin`. Las reglas de negocio son configuración:

- **Colecciones:** `users`, `media`, `menu-categories`, `dishes`. **Globals:** `site-settings`, `homepage`, `gallery`.
- **Lectura filtrada por acceso:** un plato oculto no sale ni en la web ni en la API.
- **Guardar = publicar:** los hooks invalidan el sitio completo, con respaldo cada hora (ISR). Un fallo de invalidación no deshace el guardado.

### 1.6 Datos y configuración

- Todo el contenido sale del CMS. **No existe contenido dummy ni seed**: `scripts/seed.ts` figura en la documentación para M7, pero el archivo no existe.
- Textos fijos en diccionarios tipados; el tipo obliga a que inglés y español tengan las mismas claves.
- `lib/env.ts` valida las variables al arrancar y nunca muestra sus valores.

### 1.7 Calidad y proceso

- Pruebas contadas por búsqueda en el código: ~99 bloques unitarios, ~83 de integración y ~19 E2E (los parametrizados generan más casos al ejecutarse).
- CI en cada PR: formato, lint, tipos, tests, auditoría, migraciones, detección de cambios de esquema sin migración, build y E2E.
- 12 ADRs, trabajo por milestones y un PR por funcionalidad.

---

## 2. Diagrama de la arquitectura actual

```mermaid
flowchart TB
  V["Visitante"]
  A["Administrador"]

  subgraph APP["Una aplicación Next.js por restaurante"]
    F["Rutas públicas<br/>/es, /en, /menu"]
    C["Componentes y secciones"]
    Q["lib/content<br/>lecturas anónimas"]
    L["lib/*<br/>lógica pura"]
    P["Panel /admin y REST /api"]
    D["Payload: colecciones, globals,<br/>accesos, validación, hooks"]
  end

  DB[("PostgreSQL")]
  S[("Imágenes: S3 o disco")]

  V --> F
  A --> P
  F --> C
  F --> Q
  F --> L
  C --> L
  Q -->|"Local API, sin HTTP"| D
  P --> D
  D --> DB
  D --> S
  D -.->|"al guardar: revalidatePath"| F
```

---

## 3. Evaluación: qué reutilizar, adaptar o crear

### 3.1 Decisiones que vale la pena conservar

1. **Server Components por defecto** y casi nada de JavaScript en cliente.
2. **Una sola puerta a los datos** (`lib/content`): las páginas no saben de dónde viene el contenido.
3. **Lógica pura separada y probada**, sin React ni base de datos.
4. **Idioma en la URL con diccionarios tipados**, sin librería.
5. **Tokens semánticos de diseño**: cambiar de marca no toca componentes.
6. **Validadores puros** que devuelven `true` o un mensaje traducido.
7. **Accesibilidad y SEO verificados por tests**, no por revisión manual.
8. **Instancia por cliente**, entorno validado, versiones fijas y ADRs.

### 3.2 Limitaciones que afectan al proyecto de hoteles

| # | Hallazgo verificado | Consecuencia en hoteles | Tratamiento |
| --- | --- | --- | --- |
| L1 | Siete archivos de página, UI y contenido visual importan `payload-types` (p. ej. `Hero`, `Gallery`, `CmsImage`, `SiteFooter`); también lo hacen las consultas y `lib/content/seo.ts` | La UI no compila sin Payload | Tipos de dominio propios |
| L2 | La web pública es de solo lectura | No hay patrón para crear reservas | Se diseña desde cero (sección 9) |
| L3 | `LanguageSwitcher` usa solo `usePathname()` | Cambiar de idioma borraría fechas y huéspedes | Conservar la query |
| L4 | `PUBLIC_PAGES` es una lista fija (`''`, `'menu'`) | No admite `/rooms/[slug]` en sitemap ni `hreflang` | Lista fija más rutas dinámicas |
| L5 | `MainNav` tiene dos enlaces y no hay menú móvil | Seis destinos no caben en 360 px | Menú móvil accesible |
| L6 | `dynamicParams = false` está en el layout de idioma | Podría dar 404 a habitaciones creadas tras el build cuando exista CMS | Revisar en fase 2; en fase 1 los slugs se conocen |
| L7 | La galería es una cuadrícula sin ampliación ni categorías | Insuficiente para un hotel | Filtro y visor |
| L8 | Ubicación es solo un enlace a Google Maps | Se pide mapa, indicaciones y puntos de referencia | Sección nueva |
| L9 | `formatPrice` fija EUR; el validador limita a 9 999,99 | Una noche en COP supera ese tope | Dinero en pesos enteros |
| L10 | No hay cabeceras de seguridad ni CSP (previstas en M7) | Más relevante al pedir datos personales | Incluir desde la fase 1 |
| L11 | `page.tsx` de portada mezcla consulta, normalización y composición; los helpers `text`/`media`/`clean` se repiten | Crecería con más secciones | Normalizar en la capa de contenido |
| L12 | Invalidar todo el sitio al guardar | Aceptable con pocas páginas, no para disponibilidad | La disponibilidad nunca se cachea |

Aparte, para que lo sepas: en la copia local de `rstaurante` hay un `package-lock.json` sin versionar junto al `pnpm-lock.yaml`. No se ha tocado; no debe copiarse al nuevo proyecto.

### 3.3 Matriz de reutilización

| Elemento de `rstaurante` | Trato | Detalle |
| --- | --- | --- |
| TypeScript, ESLint, Prettier, PostCSS, `.nvmrc` | **Reutilizar** | Quitando referencias a Payload |
| `i18n/config.ts`, patrón de diccionarios, `localePath.ts` | **Reutilizar** | Textos nuevos |
| `Section`, `WhatsAppButton`, enlace «saltar al contenido», foco visible | **Reutilizar** | Sin cambios de fondo |
| `links.ts` (tel, WhatsApp, direcciones), `serializeJsonLd`, validador de teléfono | **Reutilizar** | — |
| `error.tsx`, `not-found.tsx`, páginas globales | **Reutilizar** | Textos nuevos |
| Helpers E2E de axe y scroll horizontal | **Reutilizar** | — |
| `lib/content` | **Adaptar** | Mismo papel; devuelve tipos propios desde datos dummy |
| `CmsImage` | **Adaptar** | Pasa a `SiteImage`, con un tipo de imagen propio |
| `SiteHeader`, `MainNav`, `LanguageSwitcher` | **Adaptar** | Menú móvil, botón Reservar, conservar query |
| `Hero`, `About`, `Featured`, `Gallery`, `Contact`, `SiteFooter` | **Adaptar** | Rediseño visual y datos de hotel |
| `seo.ts`, `jsonLd.ts` | **Adaptar** | Rutas dinámicas; `Hotel` en vez de `Restaurant` |
| `price.ts`, `home.ts`, `env.ts` | **Adaptar** | COP; nuevos CTA; solo variables de fase 1 |
| `globals.css` | **Adaptar** | Mismos nombres de token, nueva identidad |
| CI | **Adaptar** | Sin PostgreSQL ni migraciones en fase 1 |
| `hours.ts` | **Adaptar** | Horarios de recepción, piscina o restaurante |
| Payload, `collections`, `access`, `hooks`, `fields`, Docker, S3 | **Posponer** | Patrón de referencia para la fase 2 |
| Platos, categorías, alérgenos | **Descartar** | Dominio de restaurante |
| Habitaciones, tarifas, disponibilidad, reserva, ubicación enriquecida, visor | **Crear** | Sin equivalente |

---

## 4. Arquitectura propuesta

**Monolito modular Next.js** en fase 1, sin CMS ni base de datos. Misma forma que `rstaurante`, con dos piezas nuevas: `domain` (tipos y reglas) y `features/booking` (el flujo de reserva).

### 4.1 Reglas de dependencia

1. `domain` no importa nada del resto: ni Next, ni React, ni datos dummy.
2. `components` recibe tipos de `domain`; no consulta datos.
3. Las páginas leen contenido solo por `lib/content` y reservas solo por `features/booking`.
4. **Solo esas dos puertas importan `data/`.** Se impone con una regla de ESLint (`no-restricted-imports`, sin dependencia nueva).
5. El servidor es la autoridad: precio y disponibilidad se recalculan al confirmar; lo que envíe el navegador no se da por bueno.

### 4.2 Dos puertas, dos estrategias

| | Contenido | Reservas |
| --- | --- | --- |
| Qué contiene | Hotel, habitaciones, galería, servicios | Ocupación y reservas |
| Operaciones | Solo lectura | Lectura y escritura |
| Caché | Estática (ISR en fase 2) | Ninguna |
| Cómo se sustituye después | Se reescriben las funciones de `lib/content` | Nueva implementación de `BookingRepository` |
| Interfaz formal | No: las firmas bastan | Sí: dos implementaciones reales y tests de contrato comunes |

`rstaurante` rechaza una capa de repositorios paralela porque Payload ya es su capa de datos. Aquí se admite **un único puerto**, el de reservas, porque su sustitución es segura y sus reglas de concurrencia cambian.

### 4.3 Páginas y navegación

Como en `rstaurante`, los segmentos no se traducen: `/es/rooms` y `/en/rooms`.

| Ruta | Contenido | Render |
| --- | --- | --- |
| `/{locale}` | Landing: hero con buscador, propuesta de valor, habitaciones destacadas, servicios, galería, ubicación y contacto | Estático |
| `/{locale}/rooms` | Catálogo con filtro por capacidad | Estático |
| `/{locale}/rooms/[slug]` | Fotos, características, tarifa desde y botón Reservar | Estático |
| `/{locale}/experiences` | Servicios y experiencias | Estático |
| `/{locale}/gallery` | Galería por espacios con visor | Estático |
| `/{locale}/location` | Mapa, cómo llegar, puntos de referencia y contacto | Estático |
| `/{locale}/booking` | Búsqueda y resultados | Por petición, `noindex` |
| `/{locale}/booking/checkout` | Resumen y datos del huésped | Por petición, `noindex` |
| `/{locale}/booking/confirmation/[code]` | Confirmación | Por petición, `noindex` |

Navegación: Habitaciones · Experiencias · Galería · Ubicación · idioma · **Reservar**. En móvil, menú desplegable con Reservar siempre visible; el botón de WhatsApp no debe tapar la acción de reserva.

### 4.4 Dependencias

| Dependencia | Fase 1 | Motivo |
| --- | --- | --- |
| `next`, `react`, `react-dom` | Se mantienen | Mismas versiones exactas |
| `tailwindcss`, `typescript`, `eslint`, `prettier`, `vitest`, `playwright`, `axe` | Se mantienen | Mismas versiones exactas |
| `payload`, `@payloadcms/*`, `graphql`, `sharp` directo | Fase 2 | Next 16.4.6 ya declara `sharp ^0.35.5` |
| `cross-env`, `dotenv` | Fase 2 si hacen falta | Los usan los scripts y la configuración E2E con base de datos |
| **Nuevas** | **Ninguna** | — |

Lo que podría tentar a añadir una librería se resuelve con la plataforma: fechas con cadenas `YYYY-MM-DD` y aritmética UTC, calendario con `<input type="date">`, visor con `<dialog>`, formularios con `useActionState`, fuentes con `next/font`. Un calendario de rango a medida se valorará después, con el flujo ya probado.

---

## 5. Diagrama de la arquitectura propuesta

```mermaid
flowchart TB
  V["Visitante"]

  subgraph APP["Una aplicación Next.js por hotel"]
    CP["Páginas de contenido<br/>estáticas"]
    BP["Páginas de reserva<br/>por petición"]
    UI["Componentes y secciones"]
    Q["lib/content<br/>lecturas"]
    B["features/booking<br/>buscar, confirmar, consultar"]
    DOM["domain<br/>tipos, fechas, tarifas, disponibilidad"]
    PORT{{"BookingRepository"}}

    subgraph F1["Fase 1: data/dummy"]
      DC["Contenido dummy"]
      DB1["Reservas dummy<br/>ocupación simulada + cookie"]
    end
  end

  subgraph F2["Fase 2"]
    PAY["Payload CMS y /admin"]
    PG[("PostgreSQL")]
    EXT["Pagos, correo, PMS o channel manager"]
  end

  V --> CP
  V --> BP
  CP --> UI
  BP --> UI
  CP --> Q
  BP --> Q
  BP --> B
  UI --> DOM
  Q --> DOM
  B --> DOM
  B --> PORT
  Q --> DC
  PORT --> DB1
  Q -.->|"sustituye"| PAY
  PORT -.->|"sustituye"| PAY
  PAY -.-> PG
  B -.-> EXT
```

Líneas continuas: fase 1. Discontinuas: evolución futura.

---

## 6. Estructura de carpetas

```text
hoteles/
├── .github/workflows/ci.yml
├── docs/decisions/ADR/            decisiones (sección 10)
├── public/images/                 fotos dummy con licencia registrada
├── src/
│   ├── app/
│   │   ├── (frontend)/[locale]/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── rooms/page.tsx
│   │   │   ├── rooms/[slug]/page.tsx
│   │   │   ├── experiences/page.tsx
│   │   │   ├── gallery/page.tsx
│   │   │   ├── location/page.tsx
│   │   │   ├── booking/page.tsx
│   │   │   ├── booking/checkout/page.tsx
│   │   │   ├── booking/confirmation/[code]/page.tsx
│   │   │   ├── error.tsx
│   │   │   └── not-found.tsx
│   │   ├── global-error.tsx
│   │   ├── global-not-found.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── domain/                    sin dependencias externas
│   │   ├── content.ts             Hotel, RoomType, Service, GalleryImage...
│   │   ├── booking.ts             StayQuery, Reservation, GuestDetails, errores
│   │   ├── stayDates.ts           noches, rangos, hoy en la zona del hotel
│   │   ├── availability.ts        unidades libres por noche
│   │   ├── pricing.ts             tarifa por noche y total
│   │   └── bookingRules.ts        validación de estancia y huésped
│   ├── features/booking/
│   │   ├── searchAvailability.ts
│   │   ├── createReservation.ts
│   │   ├── getReservation.ts
│   │   ├── actions.ts             'use server': traduce formulario a caso de uso
│   │   ├── stayParams.ts          lectura y escritura de la URL
│   │   ├── repository.ts          BookingRepository + implementación activa
│   │   └── components/            buscador, resultados, formulario, resumen
│   ├── data/dummy/
│   │   ├── hotel.ts               datos, contacto, ubicación
│   │   ├── rooms.ts
│   │   ├── services.ts
│   │   ├── gallery.ts
│   │   ├── occupancy.ts           ocupación relativa a hoy
│   │   └── bookingRepository.ts   adaptador dummy
│   ├── lib/
│   │   ├── content/               puerta de lectura de contenido
│   │   ├── seo.ts  jsonLd.ts  links.ts  localePath.ts  money.ts  env.ts
│   │   └── validation/
│   ├── components/
│   │   ├── sections/              Hero, Highlights, FeaturedRooms, Location...
│   │   ├── ui/                    Button, Field, Price (solo si se repiten)
│   │   └── SiteHeader, SiteFooter, MobileNav, SiteImage, RoomCard...
│   ├── i18n/
│   └── styles/globals.css
└── tests/
    ├── unit/
    ├── contract/                  mismas pruebas para cada BookingRepository
    └── e2e/
```

Se conserva el grupo `(frontend)` para que Payload pueda añadir `(payload)` en la fase 2 sin mover rutas. Se mantiene la regla de `rstaurante`: **ninguna carpeta se crea vacía por si acaso**.

---

## 7. Módulos y responsabilidades

| Módulo | Hace | No hace |
| --- | --- | --- |
| `app` | Rutas, metadatos, composición | Reglas de negocio |
| `domain` | Tipos y reglas puras: noches, tarifas, disponibilidad, validación | Acceder a datos o a la fecha del sistema (el «hoy» se le pasa) |
| `features/booking` | Coordinar búsqueda y confirmación; traducir URL, formulario y errores | Calcular tarifas por su cuenta |
| `lib/content` | Entregar contenido ya resuelto al idioma y normalizado | Exponer la forma interna de los datos |
| `data/dummy` | Datos simulados y adaptador de reservas | Importarse desde páginas o componentes |
| `components` | Presentación accesible | Consultar datos |
| `lib` | Utilidades puras de web: SEO, enlaces, dinero | Conocer reservas |
| `i18n` | Idiomas y textos fijos | Textos propios del hotel |

Funcionalidades solicitadas y quién las cubre:

| Funcionalidad | Módulos |
| --- | --- |
| Landing | `page.tsx`, `components/sections`, `lib/content` |
| Galería | `gallery/page.tsx`, visor con `<dialog>` |
| Habitaciones | `rooms/*`, `RoomCard`, `domain/content` |
| Reservas simuladas | `booking/*`, `features/booking`, `domain` |
| Ubicación | `location/page.tsx`: imagen de mapa local, indicaciones, distancias y enlaces a mapas |
| Servicios y experiencias | `experiences/page.tsx` |
| Contacto | Sección en `location`, pie y botón de WhatsApp |

---

## 8. Modelo conceptual de datos

```mermaid
erDiagram
  HOTEL ||--o{ ROOM_TYPE : ofrece
  HOTEL ||--o{ SERVICE : ofrece
  HOTEL ||--o{ GALLERY_IMAGE : muestra
  HOTEL ||--o{ LANDMARK : "cerca de"
  ROOM_TYPE }o--o{ AMENITY : incluye
  ROOM_TYPE ||--o{ RATE_RULE : "ajusta precio"
  ROOM_TYPE ||--o{ OCCUPANCY_BLOCK : bloquea
  ROOM_TYPE ||--o{ RESERVATION : "se reserva en"
  GUEST ||--o{ RESERVATION : realiza
  RESERVATION ||--|{ NIGHT_PRICE : desglosa

  HOTEL {
    string name
    text tagline_es_en
    string timeZone
    string currency
    time checkInTime
    time checkOutTime
    object contact
    object location
  }
  ROOM_TYPE {
    string id
    string slug
    text name_es_en
    int maxAdults
    int maxChildren
    int maxGuests
    int totalUnits
    int basePrice
    boolean isFeatured
  }
  RATE_RULE {
    string kind
    date from
    date to
    int price
  }
  OCCUPANCY_BLOCK {
    date checkIn
    date checkOut
    int units
    string reason
  }
  RESERVATION {
    string code
    string status
    date checkIn
    date checkOut
    int adults
    int children
    int total
    string requestId
  }
  GUEST {
    string fullName
    string email
    string phone
  }
  NIGHT_PRICE {
    date night
    int price
  }
  SERVICE {
    string kind
    text name_es_en
    text description_es_en
    int price
  }
  GALLERY_IMAGE {
    string area
    string src
    text alt_es_en
  }
  LANDMARK {
    text name_es_en
    int distanceMeters
  }
  AMENITY {
    string code
  }
```

**Reglas del modelo**

- **Tipo de habitación, no habitación física.** El visitante reserva «Suite vista al mar» y el tipo tiene `totalUnits`. Asignar la 204 es una tarea de operación posterior; se añadirá `ROOM_UNIT` si se necesita.
- **Fechas de estancia:** `YYYY-MM-DD`, sin hora. El rango es `[entrada, salida)`: quien sale el día 10 libera esa noche para quien entra el 10.
- **«Hoy»** se calcula en la zona del hotel. Valor dummy: `America/Bogota`.
- **Dinero:** enteros en pesos. Sin decimales ni coma flotante.
- **La reserva guarda el desglose por noche:** un cambio de tarifa posterior no altera reservas hechas.
- **Estados:** `confirmed` y `cancelled`. `pending` se añadirá con los pagos.
- **Textos** en `{ es, en }`; español obligatorio e inglés con respaldo en español. Las comodidades son códigos traducidos por diccionario, igual que los alérgenos en `rstaurante`.
- **Sin `hotelId`:** hay un hotel por instancia, de acuerdo con ADR-0002 de `rstaurante`.

### 8.1 Estrategia de datos dummy

1. Archivos TypeScript en `data/dummy` validados con `satisfies`: un dato mal formado no compila. Un test revisa referencias, slugs únicos y textos alternativos.
2. **Ocupación relativa a hoy** («dentro de 3 días, 4 noches, 2 unidades»), para que la demo siempre tenga fechas libres, casi agotadas y agotadas.
3. **Las reservas del visitante van en una cookie** `httpOnly`, `SameSite=Lax` y `Secure` en producción, con un máximo de 5 y caducidad de 7 días. Se suman a la ocupación simulada al buscar.
4. **Sin datos personales guardados:** nombre, correo y teléfono se validan y se descartan. La cookie lleva solo código, tipo, fechas, ocupación, precio e identificador de envío.
5. Aviso visible de **demostración: no es una reserva real** en checkout y confirmación.
6. Imágenes locales con licencia de uso registrada en `docs`.

*Por qué cookie y no memoria del servidor:* la memoria se pierde al reiniciar, no se comparte entre instancias en un hosting serverless y mezclaría reservas de visitantes distintos. **Limitación aceptada:** cada visitante ve su propia simulación; dos visitantes no compiten por la misma habitación hasta la fase 2. Como la cookie es manipulable, se valida al leerla y nunca servirá como prueba de una reserva real.

---

## 9. Flujo de disponibilidad y reserva

```mermaid
sequenceDiagram
  actor V as Visitante
  participant P as Páginas de reserva
  participant B as features/booking
  participant D as domain
  participant R as BookingRepository

  V->>P: Fechas y huéspedes (GET /booking?...)
  P->>B: searchAvailability(estancia)
  B->>D: validar fechas y ocupación
  B->>R: ocupación del rango
  R-->>B: bloqueos y reservas
  B->>D: unidades libres y precio por noche
  B-->>P: tipos disponibles con total
  P-->>V: resultados
  V->>P: Elige habitación (checkout?room=...)
  P-->>V: resumen y formulario
  V->>P: Confirmar (Server Action)
  P->>B: createReservation
  B->>D: validar y recalcular precio
  alt precio distinto al mostrado
    B-->>P: price_changed
    P-->>V: nuevo total, pide confirmar de nuevo
  else precio igual
    B->>R: create (comprueba y guarda)
    alt sin unidades
      R-->>B: sold_out
      B-->>P: alternativas
      P-->>V: aviso y otras habitaciones
    else con unidades
      R-->>B: reserva con código
      P-->>V: redirección a confirmation/código
    end
  end
```

### 9.1 Reglas de cálculo

- **Unidades libres** = `totalUnits` − la ocupación de la **noche más cargada** del rango. No se suman todas las reservas que tocan el rango: dos estancias que no coinciden no ocupan dos unidades.
- **Total** = suma de noches. Para cada noche se aplica la regla de temporada; si no hay, la de fin de semana; si no hay, el precio base.
- **Validación:** entrada no anterior a hoy, salida posterior, máximo 30 noches, máximo 365 días de antelación, al menos un adulto y capacidad suficiente.
- **Una habitación por reserva** en fase 1.

### 9.2 Contrato del puerto

Orientativo; se concreta al implementar.

```ts
interface BookingRepository {
  findOccupancy(range: StayRange): Promise<OccupancyEntry[]>
  // Comprueba y guarda como una sola operación; repetir requestId devuelve la misma reserva.
  create(input: NewReservation): Promise<
    { ok: true; reservation: Reservation } | { ok: false; reason: 'sold_out' }
  >
  findByCode(code: string): Promise<Reservation | null>
}
```

Los fallos esperados son valores de retorno; las excepciones quedan para averías.

### 9.3 Estado e interfaz

- **La URL guarda la búsqueda** (`checkIn`, `checkOut`, `adults`, `children`, `room`). Se puede compartir, recargar y volver atrás, sin librería de estado. **Nunca contiene datos personales.**
- La fecha mínima del buscador se fija en el navegador o por petición: en la portada estática quedaría congelada al hacer el build.
- Funciona sin JavaScript: búsqueda por GET y confirmación por formulario. JavaScript mejora los mensajes y evita el doble envío.
- Estados a diseñar: sin buscar, cargando, resultados, quedan pocas, sin disponibilidad con alternativas, datos inválidos, agotada al confirmar, precio cambiado, confirmación y código desconocido.
- La confirmación solo se ve en el navegador que reservó. Otro recibe «reserva no encontrada».

«Tiempo real» en fase 1 significa consultar en cada búsqueda y volver a comprobar al confirmar. No se usan WebSockets: no aportan nada sin inventario compartido.

---

## 10. Recomendaciones y decisiones arquitectónicas

### 10.1 Decisiones propuestas (futuros ADR)

| ID | Decisión | Alternativa descartada | Coste aceptado |
| --- | --- | --- | --- |
| H-01 | Un hotel por instancia | Portal multihotel | Pasar a multihotel exigirá cambiar rutas y modelo |
| H-02 | CMS en fase 2 | Payload desde el inicio | Sin panel: cambiar contenido requiere editar código |
| H-03 | Tipos de dominio propios | Tipos generados por Payload | Habrá que mapear Payload a dominio en fase 2 |
| H-04 | Un único puerto, el de reservas | Repositorio para cada entidad | El contenido se cambia reescribiendo funciones |
| H-05 | Reservas dummy en cookie | Memoria, `localStorage`, archivo | Simulación por visitante |
| H-06 | Búsqueda en la URL | Estado global de cliente | Hay que validar siempre los parámetros |
| H-07 | Server Actions para confirmar | API REST propia | Si hay app móvil o PMS, se añade un Route Handler sobre el mismo caso de uso |
| H-08 | Fechas sin hora y COP entero | `Date` y decimales | Otra moneda obligará a revisar formato y unidad mínima |
| H-09 | Mapa como imagen local con enlaces | Google Maps embebido | No es interactivo en fase 1 |
| H-10 | Cero dependencias nuevas | Librerías de fechas, formularios y calendario | Algo más de código propio y probado |

### 10.2 Evolución prevista

| Fase | Entrega | Qué cambia en el código |
| --- | --- | --- |
| **1. Demo** | Sitio completo con datos simulados | — |
| **2. CMS y reservas reales** | Payload, PostgreSQL, panel de habitaciones, tarifas y reservas | Nueva `lib/content` y `PayloadBookingRepository` |
| **3. Comercial** | Correo, pagos, cancelación, roles | Estado `pending`, webhooks, retención de datos |
| **4. Integraciones** | PMS o channel manager, si un cliente lo pide | Nuevo adaptador de ocupación |

**Puntos críticos de la fase 2:**

- **Sobreventa:** `create` debe comprobar y guardar dentro de una transacción con bloqueo por tipo de habitación. `rstaurante` ya usa `pg_advisory_xact_lock` en `Users.ts`, un precedente directo.
- **Reintentos:** `requestId` único en base de datos.
- **Accesos:** `reservations` y `guests` sin lectura ni creación anónima por REST. El acceso público pasa solo por el caso de uso del servidor.
- **Consulta de una reserva:** código aleatorio más un segundo dato, con límite de intentos.
- **Publicación:** recuperar los hooks de revalidación de `rstaurante` y revisar `dynamicParams` para habitaciones nuevas.
- **Infraestructura de integración:** recuperar Docker, migraciones y el job de CI con PostgreSQL.

### 10.3 Seguridad y privacidad

- Desde la fase 1: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y protección contra iframes.
- Validación completa en servidor. Next compara `Origin` y `Host` en las Server Actions (verificado en la documentación instalada).
- Ningún dato personal en URL, cookies ni logs.
- Antes de reservas reales: límite de peticiones, antispam, política de retención y consentimiento. **Revisar con asesoría legal** el tratamiento de datos personales y los impuestos hoteleros en Colombia; esta propuesta no los resuelve. Los precios dummy se muestran como totales simulados.

### 10.4 Calidad

| Nivel | Qué cubre |
| --- | --- |
| Unitario | Noches, salida/entrada el mismo día, cambio de mes y año bisiesto, noche más cargada, temporadas, capacidad, validación, formato COP, diccionarios |
| Contrato | Agotado, reintento, búsqueda por código; luego se ejecutará igual contra PostgreSQL |
| E2E | Reserva completa, sin disponibilidad, agotada al confirmar, cambio de idioma conservando fechas, menú móvil |
| Accesibilidad | axe WCAG 2.2 AA, teclado en visor y menú, 360 px |

Objetivos: sin violaciones graves de axe, sin scroll horizontal a 360 px y LCP ≤ 2,5 s en móvil. El LCP merece atención: `rstaurante` documenta su portada en el límite de 2,5 s y un hotel lleva más fotografía.

### 10.5 Dirección visual

El diseño actual de `rstaurante` es neutro a propósito, en espera de branding. Se conserva su disciplina de tokens, pero el hotel necesita identidad propia: fotografía grande, tipografía de títulos con `next/font`, más espacio y la reserva siempre a mano. Se respetará `prefers-reduced-motion`.

### 10.6 Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Que la demo se tome por reserva real | Aviso visible y `noindex` en todo `/booking` |
| Peso de las fotografías | `next/image`, tamaños por uso, una sola imagen prioritaria |
| Que el adaptador dummy oculte problemas de concurrencia | Contrato explícito; test concurrente obligatorio en fase 2 |
| Crecer hacia multihotel | Decisión H-01 registrada; no se prepara por adelantado |
| APIs de Next 16 distintas de lo habitual | Consultar la documentación instalada antes de programar, como exige `AGENTS.md` de `rstaurante` |

### 10.7 Plan de implementación propuesto

Cada paso es entregable por separado, con tests primero.

1. **Base:** configuración, idiomas, layout, navegación, tokens y CI.
2. **Contenido:** dominio, datos dummy y `lib/content`.
3. **Landing, habitaciones y detalle.**
4. **Galería, experiencias, ubicación y contacto.**
5. **Motor de reservas:** fechas, tarifas, disponibilidad y contrato.
6. **Flujo de reserva:** búsqueda, checkout y confirmación.
7. **Cierre:** SEO, cabeceras, accesibilidad y rendimiento.

---

## 11. Decisiones del propietario sobre las dudas (2026-11-30)

| # | Tema | Decisión |
| --- | --- | --- |
| 1 | Hotel ficticio | Hotel boutique de playa inventado, en el Caribe colombiano |
| 2 | Fotos | Las elige y descarga Claude, con permiso del propietario: imágenes de licencia libre, con origen y licencia registrados en `docs` |
| 3 | Precios | Por habitación y noche |
| 4 | Niños | Cuentan para la capacidad, sin recargo |
| 5 | Proyecto y Git | `hoteles`, en `D:\Emprendimientos\hoteles`. **No se crea repositorio:** lo sube el propietario después |

El archivo de CI se incluye en el proyecto, pero no se ejecutará hasta que exista el repositorio.

## 12. Diferencias entre la propuesta y la fase 1 implementada

- El puerto `BookingRepository` vive en `features/booking/port.ts`; `repository.ts` elige la implementación activa.
- La cookie guarda el desglose de precios por noche y no el total, que se recalcula al leerla.
- `dynamicParams = false` no se usa: daría 404 a las confirmaciones. El layout rechaza los idiomas desconocidos.
- La CSP permite scripts en línea: las páginas estáticas no pueden llevar un nonce por petición.
- El botón flotante de WhatsApp solo aparece desde 1280 px, donde no tapa la reserva; en el resto está en contacto y pie.
- Las decisiones H-01 a H-10 quedan en la sección 10.1 y no se han separado en archivos ADR.
