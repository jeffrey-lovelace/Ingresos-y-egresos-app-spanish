# Panel de Gastos

App web (PWA) gratuita para registrar gastos mensuales en varias monedas, con tipo de cambio actualizable, presupuesto y desglose por categoría. Publicada en https://panelgastos.com (Vercel). Idioma: UI, textos visibles y nombres de variables en **español**; **comentarios de código en inglés**.

## Estructura
- `panel-gastos/` — **la app real** (React 19 + Vite 8 + vite-plugin-pwa). Trabaja siempre aquí.
  - `src/App.jsx` — casi toda la app en un único componente `PanelGastos` (~1400 líneas): constantes, helpers (`fmt`, `simbolo`, `convertir`), temas claro/oscuro, vistas por `vista` (`NAV`).
  - `src/main.jsx` — monta `App` + `<Analytics />` de Vercel.
  - `src/index.css`, `src/App.css` — estilos globales.
  - `index.html` — SEO (meta, Open Graph, JSON-LD), verificación de Google y script de AdSense.
  - `vite.config.js` — manifiesto PWA (nombre, colores, íconos).
  - `scripts/gen-icons.mjs` — genera los PNG de `public/` con `sharp`.
  - `dist/` — salida de build. No editar a mano.
- `panel-gastos.jsx` (raíz) — prototipo antiguo. **No editar**; solo referencia histórica.

## Comandos (desde `panel-gastos/`)
- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción (verificar que pasa antes de dar algo por terminado)
- `npm run lint` — oxlint
- `npm run preview` — sirve `dist/`
- `node scripts/gen-icons.mjs` — regenerar íconos PWA

No hay tests automatizados ni TypeScript. Verifica cambios con `lint` + `build` y, si toca UI, probando en el navegador (claro/oscuro, móvil/escritorio).

## Datos y persistencia
- Sin backend: todo se guarda en `localStorage` bajo `STORAGE_KEY = "panel-gastos-v1"` (más `panel-gastos-instalar-cerrado`).
- **Nunca rompas datos existentes de usuarios.** Si cambias la forma de lo guardado, añade compatibilidad/migración al cargar (campos opcionales con valores por defecto) en lugar de cambiar la clave.
- La importación/exportación JSON debe seguir aceptando archivos antiguos.

## APIs externas
- `https://open.er-api.com/v6/latest/{MONEDA}` — tipo de cambio (manejar errores y estado de carga).
- `https://ipwho.is/` — detección de país/moneda por defecto (puede fallar; siempre tener fallback a `navigator.language`).

## Convenciones
- Estado con `useState`/`useEffect`/`useMemo`; sin librerías de estado ni de UI. No añadir dependencias sin motivo claro.
- Colores: usar los objetos `TEMA_CLARO`/`TEMA_OSCURO` y `PALETA`/`PALETA_OSCURA`; todo cambio visual debe funcionar en ambos modos.
- Íconos vía el componente `Icon` y `ICON_PATHS` (SVG inline), no librerías de íconos.
- Formato de montos siempre con `fmt(monto, moneda)`; fechas en ISO (`YYYY-MM-DD`, mes `YYYY-MM`).
- Mobile-first: la mayoría de usuarios entra desde el teléfono.
- Mantener SEO de `index.html` y el manifiesto PWA coherentes entre sí (nombre, descripción, `theme_color`).

## Agentes disponibles (`.claude/agents/`)
- `revisor-codigo` — revisa cambios en busca de bugs, pérdida de datos y regresiones.
- `ui-ux` — diseño, responsive, accesibilidad, modo oscuro.
- `seo-pwa` — SEO, PWA, rendimiento, AdSense/Analytics, despliegue en Vercel.
- `finanzas-logica` — lógica de monedas, conversiones, presupuesto, categorías y persistencia.
