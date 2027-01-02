# AGENTS.md — Guía para agentes de IA

> Lee este archivo antes de modificar el repositorio. Es la guía operativa para
> cualquier agente de IA. El detalle de contenido, datos y despliegue está en
> [README.md](./README.md); el sistema de diseño y las reglas de marca, en
> [DESIGN.md](./DESIGN.md). `AGENTS.md` y `README.md` son la documentación vigente:
> `docs/superpowers/` conserva el spec y el plan iniciales (históricos).

## Contexto y estado

- **Proyecto:** sitio oficial de la **Iglesia Adventista del Séptimo Día El Dorado**,
  Quito, Ecuador (`IASD El Dorado`). El sitio pertenece a la iglesia; la cuenta de
  AWS, el dominio y los correos institucionales deben quedar a nombre de la iglesia,
  no de una persona.
- **Stack:** Astro 7 (salida estática), Tailwind CSS 4 vía `@tailwindcss/vite`,
  TypeScript 6. Sin backend en el repositorio. Gestor de paquetes: **pnpm**
  (`pnpm-lock.yaml`).
- **Idioma:** todo el sitio, la documentación, los textos de interfaz y los mensajes
  de error están en **español** (`es-EC`). El código y los nombres técnicos pueden
  estar en inglés.
- **Formularios hoy:** tres formularios (`contacto`, `plan-visita`,
  `compromiso-donacion`) aún conservan markup de **Netlify Forms** (pendiente
  de migrar a API Gateway + Lambda + Amazon SES). En desarrollo local funcionan
  en modo demostración (`localStorage`).
- **Producción actual:** AWS Amplify Hosting (`d1nzxlktdjk23`, región `us-east-2`)
  desplegado desde **GitHub Actions** vía OIDC al hacer push a `main`. Las
  notificaciones de formularios con Amazon SES siguen pendientes (sin depender
  del backend de Amplify Basic, que se pausa tras 7 días sin uso).
- **Dominio:** `https://iasdeldoradoquito.com` (registrado en Route 53,
  zona `Z07878631EYPIOCBFRFY3`, y conectado a AWS Amplify Hosting `d1nzxlktdjk23`
  con certificado ACM en `us-east-1`).
- **Repositorio:** `git@github.com:iasd-el-dorado/web.git`. La rama principal
  de producción es `main` (el PR #1 ya fusionó `feat/amplify`).

## Comandos

Requisito: **Node.js ≥ 22.23.4** (lo exige Astro 7.5.3) y **pnpm**. Para Playwright y
la tarjeta Open Graph se usa **Google Chrome** instalado en el sistema
(`channel: 'chrome'`); no hace falta `playwright install`.

```bash
pnpm install
pnpm dev             # http://localhost:4321
pnpm build           # genera dist/
pnpm preview         # sirve dist/
pnpm check           # astro check: tipos y diagnósticos
pnpm test:e2e        # Playwright + axe-core (alias: pnpm test)
pnpm generate:icons  # regenera src/lib/icons.ts y PNG oficiales del símbolo
pnpm generate:og     # regenera public/og-image.png (requiere pnpm build previo)
```

- No hay script de lint ni de formato. Sigue el estilo del archivo que edites
  (comillas simples, punto y coma, 2 espacios; Tailwind en clases).
- `pnpm test:e2e` ejecuta `pnpm build && pnpm preview --host 127.0.0.1 --port 4321`
  y prueba en dos proyectos: `escritorio` (1440×900) y `movil` (Pixel 7, 390×844).
  Son 86 pruebas (43 por proyecto), incluyendo modo claro y oscuro.
- **Cuidado con el puerto 4321:** Playwright reutiliza un servidor ya activo
  (`reuseExistingServer`). Si tienes un `pnpm preview` viejo abierto, detenlo antes
  de probar o las pruebas correrán contra un build anterior. `CI=1` desactiva la
  reutilización y `BASE_URL` apunta las pruebas a un servidor ya existente.
- `pnpm generate:og` necesita Chrome y un `pnpm build` reciente; no se ejecuta en el
  build de Netlify.
- Las pruebas cubren rutas y SEO (`site.spec.ts`), los tres formularios y honeypot
  (`forms.spec.ts`), accesibilidad con axe-core en modo claro y oscuro (`a11y.spec.ts`)
  y el cambio/persistencia de tema visual (`theme.spec.ts`).

## Mapa del repositorio

```
src/data/site.ts          Datos y textos editables de la iglesia (contacto, horarios, donaciones, FAQ, créditos)
src/data/programs.ts      Programas y ministerios (categorías, horarios, textos)
src/layouts/BaseLayout.astro  <head>, SEO, canonical, Open Graph, JSON-LD, Header/Footer/MobileActionBar
src/components/           Header, Footer, MobileActionBar, PageHero, tarjetas, FAQ, formularios, marca
src/pages/                Rutas: /, /programas, /visitanos, /donar, /contacto, /privacidad, /gracias, /og-card, 404
src/scripts/forms.ts      Lógica de formularios: validación, honeypot, fechas de visita, prellenado, envío/demo
src/scripts/nav.ts        Menú móvil y cabecera
src/scripts/programs-filter.ts  Filtros de programas con aria-pressed
src/styles/globals.css    Tokens de diseño, utilidades y clases de componente (.btn, .field-*, .card, etc.)
src/lib/icons.ts          GENERADO: no editar a mano (usar pnpm generate:icons)
public/brand/             SVG oficiales IASD: no modificar
public/og-image.png       GENERADO por pnpm generate:og
scripts/                  generate-icons.mjs, generate-og.mjs
tests/e2e/                site.spec.ts, forms.spec.ts, a11y.spec.ts
netlify.toml              Build, cabeceras de seguridad, caché y noindex
astro.config.mjs          site (dominio canónico), sitemap y Tailwind
README.md                 Documentación principal (estado, datos, formularios, despliegue)
DESIGN.md                 Sistema de diseño, componentes y reglas de marca
docs/superpowers/         Spec y plan iniciales (históricos)
```

Rutas públicas: `/`, `/programas`, `/visitanos`, `/donar`, `/contacto`,
`/privacidad`, `/gracias` (respaldo sin JavaScript, `noindex`) y `404`. `/og-card` es
interna (`noindex`) y solo sirve para generar la imagen social.

## Reglas que no se negocian

### Marca oficial IASD

- Los archivos de `public/brand/` son oficiales y **no se modifican** (ni color,
  proporciones ni añadidos). El **símbolo** se usa siempre en un solo color sólido:
  denim o blanco. El azul denim oficial es `#2F557F`.
- Nombres formales: **Iglesia Adventista del Séptimo Día El Dorado** (nombre completo)
  o **IASD El Dorado** (corto). No usar «IASD ElDorado» ni «Iglesia Adventista El
  Dorado» en textos formales.
- El identificador textual acompaña al logotipo cuando hay espacio («El Dorado ·
  Quito · Ecuador»). No incrustar texto en el SVG.
- El detalle está en `DESIGN.md` → «Marca oficial IASD».

### Datos de la iglesia

- **Nunca inventes datos** (dirección, coordenadas, teléfonos, correos, redes,
  horarios, cuentas bancarias, nombres de líderes, testimonios, cifras, fotos). Si
  un campo está vacío, la interfaz debe omitirlo con elegancia; no rellenarlo con
  ejemplos.
- Los datos confirmados y los pendientes están en README → «Datos confirmados y por
  confirmar». Antes de publicar, la iglesia debe confirmar horarios, cuentas
  bancarias/enlace de donaciones, redes opcionales, nombre legal y fecha de
  privacidad.
- Casi todo el contenido editable vive en `src/data/site.ts` y
  `src/data/programs.ts`; evita duplicar datos en componentes.
- La única fotografía es `src/assets/photos/quito-panorama.jpg` (Diego Delso,
  CC BY-SA 4.0). Su crédito y enlace de licencia deben permanecer visibles en el pie
  y en `site.photoCredits`. No agregues fotos de personas sin autorización expresa.

### Donaciones, privacidad y seguridad

- **Ningún formulario pide datos de tarjeta**, contraseñas ni claves bancarias. No
  hay pasarela de pago ni cobros en línea: el formulario de donación registra un
  **compromiso** y la iglesia coordina la entrega por sus canales oficiales.
- **Analítica y rastreadores:** el **único** servicio de terceros permitido en el
  sitio es **Google Analytics 4 (GA4)**, y **solo en producción** (`main` /
  `iasdeldoradoquito.com`). El ID se lee en GitHub Actions desde AWS SSM
  Parameter Store (`/iasd-el-dorado/prod/ga4-measurement-id`, tier `Standard`) e
  inyecta `PUBLIC_GA4_ID` en el build. `BaseLayout.astro` aplica doble bloqueo
  (build-time si `PUBLIC_GA4_ID` está vacío y runtime si `window.location.hostname`
  no es `iasdeldoradoquito.com` ni `www.iasdeldoradoquito.com`). No agregar
  cookies publicitarias, píxeles ni Google Fonts (las fuentes son locales vía
  `@fontsource-variable`). En pruebas locales (`PUBLIC_GA4_ID` vacío), las
  pruebas E2E siguen verificando que no haya scripts externos ni campos de
  tarjeta. Mantén `/privacidad` alineada con la práctica de la IASD global
  (`adventist.org`), la División Sudamericana (`adventistas.org`) y la LOPDP de
  Ecuador.
- No agregues secretos ni credenciales al repositorio (`.env` está ignorado; usa
  variables de entorno o el panel del proveedor).
- Mantén el honeypot `bot-field`, el consentimiento con enlace a `/privacidad`, la
  validación accesible y el respaldo sin JavaScript (`action="/gracias"`).
- Mientras Netlify Forms sea el backend activo, conserva `data-netlify="true"`,
  `method="POST"`, el `name` del formulario y el campo oculto `form-name`.

### Formularios (comportamiento actual)

- Tres formularios: `contacto` (Inicio y `/contacto`), `plan-visita`
  (`/visitanos#planifica`) y `compromiso-donacion` (`/donar#compromiso`).
- **Producción en Netlify:** `fetch('/', { method: 'POST' })` con
  `application/x-www-form-urlencoded`; Netlify Forms guarda el envío y notifica a los
  correos configurados en el panel.
- **Local (`localhost`, `127.0.0.1`, `::1`, `file:`):** modo demostración: valida,
  espera ~0,65 s y guarda hasta 25 envíos en `localStorage`
  (`iasd-eldorado-demo-submissions`). No hay envío de red.
- **Plan de visita:** el campo `fecha_preferida` es un `<select data-visit-dates>`
  con «Aún no lo sé» + los próximos 8 sábados, que genera `populateVisitDates()` en
  `src/scripts/forms.ts` (si hoy es sábado, la primera opción dice «Hoy · …»). Otra
  fecha se indica en las notas. El panel de éxito muestra la fecha formateada.
- **Casillas:** la casilla de consentimiento mide 24 px (`h-6 w-6`); las opciones de
  necesidades usan 16 px (`h-4 w-4`). El botón de envío y los controles deben
  conservar áreas táctiles cómodas (≥ 44 px cuando aplique).
- **Prellenado por URL:** `motivo` (`visitar`, `biblia`, `oracion`, `programas`,
  `donar`, `otro`) y `programa` en `/contacto`; `tipo` (`diezmo`,
  `ofrenda-local`, `mision`, `donde-mas-se-necesite`) en `/donar`.
- Si agregas o cambias campos, actualiza el HTML, la validación en `forms.ts`, las
  pruebas, la política de privacidad y (si aplica) la configuración de Netlify.

### Dominio, SEO y despliegue

- `site.url` (`src/data/site.ts`) alimenta canonical, Open Graph y JSON-LD;
  `site` (`astro.config.mjs`) alimenta el sitemap.
- Al cambiar el dominio, actualiza **en el mismo cambio**:
  1. `site.url` en `src/data/site.ts`
  2. `site` en `astro.config.mjs`
  3. `Sitemap:` en `public/robots.txt`
  4. El dominio visible de `src/pages/og-card.astro`
  5. `pnpm build && pnpm generate:og` para regenerar `public/og-image.png`
  6. README/AGENTS y cualquier texto que mencione el dominio
- `/gracias` y `/og-card` deben seguir fuera del sitemap y con `noindex`
  (`BaseLayout`, `astro.config.mjs` y `netlify.toml`).
- No edites `src/lib/icons.ts`, los PNG oficiales del símbolo ni
  `public/og-image.png` a mano; usa los scripts.
- `netlify.toml` define cabeceras de seguridad, caché y `NODE_VERSION = "22"`.

### Despliegue en AWS Amplify (estado actual)

- El hosting estático (`output: "static"`) ya está en producción en **AWS Amplify
  Hosting** (`d1nzxlktdjk23`, `us-east-2`) con dominio `iasdeldoradoquito.com`
  y despliegue por rama vía **GitHub Actions + OIDC** (`.github/workflows/deploy-amplify.yml`).
  La infraestructura se gestiona con Terraform en `iasd-el-dorado/devops`.
- **Pendiente de migrar:** los formularios aún conservan markup de Netlify Forms.
  Cuando la junta apruebe la migración de formularios: notificar por **Amazon
  SES** (API Gateway + Lambda en `us-east-2`) sin depender del backend de
  Amplify Basic (Postgres/Auth se pausa tras 7 días sin uso y no despierta con
  una petición). Conserva honeypot, validación, consentimiento, accesibilidad,
  privacidad y la ausencia total de datos de tarjeta. Actualiza pruebas, la
  política de privacidad, README y AGENTS.
- No registres nuevos dominios ni crees servicios de pago sin aprobación
  explícita de la iglesia.

## Verificación antes de terminar

1. `pnpm check` — 0 errores, 0 warnings y 0 hints (o explica cualquiera que quede).
2. `pnpm test:e2e` — suite completa en verde (escritorio y móvil; axe-core sin
   violaciones críticas ni serias). Si había un `preview` viejo en 4321, detenlo
   antes.
3. Si cambiaste dominio, metadatos sociales, marca o la tarjeta OG, ejecuta
   `pnpm build && pnpm generate:og` y revisa el resultado.
4. Si cambiaste comportamiento, contenido editable, scripts, despliegue o diseño,
   actualiza la documentación correspondiente (`README.md`, `DESIGN.md`, `AGENTS.md`).
5. No afirmes que algo está listo o corregido sin haber ejecutado la verificación
   después del último cambio.

## Decisiones pendientes (no asumir)

- **Dominio definitivo:** `iasdeldoradoquito.com` (recomendado) frente a
  `iasdeldorado.com` (ambiguo por la iglesia homónima de Guayaquil). También se
  evaluó `iasdeldoradouio.com`. La junta decide.
- **Ruta de cuenta AWS:** experiencia nueva con identidad de la iglesia + team
  members, o AWS clásico con root/IAM/Organizations (permite delegar facturación y
  cuentas miembros transferibles). Sin decidir.
- **Aprobaciones de la junta:** presupuesto, responsables (administrador técnico,
  respaldo, facturación, recepción de formularios), cuentas institucionales y datos
  pendientes de la iglesia.
