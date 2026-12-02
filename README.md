# Casa Salobre: sitio de hotel con reservas simuladas

Sitio público de un hotel boutique ficticio, en español e inglés, con precios en pesos colombianos. Fase 1: todo funciona con datos dummy, sin base de datos ni servicios externos. La arquitectura y sus motivos están en [ARQUITECTURA.md](ARQUITECTURA.md).

## Puesta en marcha

Requisitos: Node.js ≥ 24.22.3 y pnpm 11.

```bash
pnpm install
cp .env.example .env
pnpm dev            # http://localhost:3000
```

| Comando         | Qué hace                                                       |
| --------------- | -------------------------------------------------------------- |
| `pnpm verify`   | Formato, lint, tipos, tests unitarios y de contrato, y build   |
| `pnpm test:e2e` | E2E con Playwright sobre el build (ejecuta antes `pnpm build`) |
| `pnpm start`    | Sirve el build de producción                                   |

La primera vez, los E2E necesitan `pnpm exec playwright install chromium`. El build descarga las tipografías de Google Fonts y las sirve desde el propio sitio, por lo que necesita conexión.

## Dónde se cambia cada cosa

| Quiero cambiar                         | Archivo                                      |
| -------------------------------------- | -------------------------------------------- |
| Datos del hotel, contacto y ubicación  | `src/data/dummy/hotel.ts`                    |
| Habitaciones, precios y temporada alta | `src/data/dummy/rooms.ts`                    |
| Servicios y experiencias               | `src/data/dummy/services.ts`                 |
| Fotos de la galería                    | `src/data/dummy/gallery.ts`                  |
| Ocupación simulada                     | `src/data/dummy/occupancy.ts`                |
| Textos fijos                           | `src/i18n/dictionaries/{es,en}.ts`           |
| Colores y tipografías                  | `src/styles/globals.css`, `src/lib/fonts.ts` |

Las fotos son CC0; su origen está en [docs/images.md](docs/images.md). Para añadir una, cópiala en `public/images` y declárala en `src/data/dummy/images.ts`.

## Diseño y animaciones

Inspirado en las referencias del propietario: escenas oscuras y buscador de cristal (ReelTrip) y bloques de color saturado con movimiento elástico (YumLog). Tipografía Fraunces con el eje SOFT al máximo y Figtree; colores en `src/styles/globals.css`.

- Sin librerías de animación: CSS y un `IntersectionObserver` (`src/components/motion`).
- Los elementos con `data-reveal` aparecen al entrar en pantalla; sin JavaScript se ven desde el principio.
- El botón de pausa del hero detiene todo lo que se mueve solo (WCAG 2.2.2), y se respeta «reducir movimiento». Los E2E se ejecutan en ese modo.

## Probar la demo

La ocupación es relativa al día de hoy, así que estos casos siempre existen:

| Caso                                              | Entrada dentro de | Noches |
| ------------------------------------------------- | ----------------- | ------ |
| Todo disponible                                   | 60 días           | 2      |
| Última Habitación Ceiba y Suite Horizonte agotada | 9 días            | 2      |
| Hotel lleno, con fechas alternativas              | 41 días           | 2      |

Las reservas se guardan 7 días en una cookie de ese navegador (máximo 5), sin datos personales. Dos visitantes no compiten entre sí: eso llega con la base de datos en la fase 2.

## Estructura

```
src/
├── app/(frontend)/[locale]/   páginas
├── domain/                    reglas puras: fechas, tarifas, disponibilidad, validación
├── features/booking/          flujo de reserva y su puerto (BookingRepository)
├── data/dummy/                datos simulados
├── lib/content/               única puerta de lectura de contenido
├── lib/, components/, i18n/, styles/
tests/
├── unit/, contract/           Vitest
└── e2e/                       Playwright + axe
```

Solo `lib/content` y `features/booking/repository.ts` pueden importar `data/`; ESLint lo impide en el resto.

## Pasar a datos reales (fase 2)

1. Reescribir las funciones de `src/lib/content` sobre el CMS, con las mismas firmas.
2. Crear otra implementación de `BookingRepository` y devolverla en `repository.ts`. Debe pasar `tests/contract/bookingRepository.ts` y, además, un test de concurrencia: la comprobación y el guardado van en una transacción con bloqueo.
