# Desarrollo local de Pixel

## Requisitos

Node.js 22.12+ (rama 22), npm 10 y MongoDB 8. `.nvmrc` selecciona Node 22. Docker Compose v2 es opcional; facilita levantar MongoDB.

## Instalación

En la raíz del repositorio:

```bash
cp .env.example .env
npm ci
npm run db:up
npm run dev
```

En PowerShell, copia el entorno con `Copy-Item .env.example .env`.

Si usas MongoDB ya instalado o Atlas, configura MONGODB_URI y omite db:up. Nunca subas .env ni la URI con credenciales.

db:up espera a que el healthcheck de MongoDB confirme que la base de datos está lista antes de retornar.

El comando dev compila primero contracts y después ejecuta contracts watch, API y Vite. Ctrl+C detiene los procesos de desarrollo. MongoDB de Docker permanece disponible hasta ejecutar db:down.

## Variables

El archivo .env vive en la raíz. API lo carga explícitamente al iniciar; Vite usa esa misma raíz como envDir. Las variables de proceso tienen prioridad.

| Variable | Ejemplo | Uso |
| --- | --- | --- |
| NODE_ENV | development | development, test o production |
| HOST | 127.0.0.1 | Interfaz de escucha de API |
| PORT | 4000 | Puerto API |
| MONGODB_URI | mongodb://127.0.0.1:27017/pixel | Conexión requerida |
| WEB_ORIGIN | http://localhost:5173,http://127.0.0.1:5173 | Lista de orígenes CORS exactos |
| VITE_PORT | 5173 | Puerto Vite |
| API_PROXY_TARGET | http://127.0.0.1:4000 | Destino del proxy /api |

Los puertos y el proxy deben concordar si cambias PORT. API_PROXY_TARGET es configuración del servidor Vite y no se expone como una clave de cliente. Ninguna clave privada debe usar prefijo VITE_.

Esta etapa no requiere SESSION_SECRET, claves de IA ni selección de modelo.

## Frontend

Rutas disponibles:

- /login
- /dashboard
- /companies
- /company/:companyId
- /company/:companyId/brand
- /company/:companyId/pixel
- /company/:companyId/chat

La raíz redirige a dashboard. El shell incluye navegación global y navegación contextual cuando la ruta contiene companyId. El ID en la URL no acredita que una empresa exista ni concede acceso; todavía no hay endpoints de negocio.

Las pantallas contienen título y estado vacío. No hay formularios de login, métricas, empresas demo, chat falso ni avatar.

## API

```bash
curl http://127.0.0.1:4000/api/health
curl http://127.0.0.1:4000/api/ready
```

Health devuelve status ok y service pixel-api. Es una comprobación del proceso.

Readiness devuelve ready y database connected cuando MongoDB está disponible; si la conexión cae, devuelve 503 con error normalizado. API comprueba MongoDB antes de abrir su puerto al arrancar: si falta la base de datos, falla con mensaje seguro.

Estructura pequeña de módulos: auth, companies, brand-dna, avatars, conversations y creative-memory. Sus routers reservan el espacio; las rutas de negocio todavía devuelven 404.

Los errores usan `{ error: { code, message, requestId, fields? } }`. CORS permite únicamente WEB_ORIGIN; las peticiones sin Origin (curl, procesos internos) están permitidas. El logging evita bodies, cookies, headers privados, query strings y URI MongoDB.

## Verificación

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:smoke
npx playwright install chromium
npm run test:e2e
```

MongoDB debe estar disponible para smoke y E2E. Los tests unitarios de API usan la aplicación Express sin abrir puerto ni conectar MongoDB.

GitHub Actions ejecuta esos checks con MongoDB en un contenedor y Chromium. Playwright arranca el comando dev para verificar las rutas, navegación responsive y proxy real.

## Build y ejecución separada

```bash
npm run build
npm run start --workspace=@pixel/api
```

En otra terminal:

```bash
npm run preview --workspace=@pixel/web
```

Preview sirve el build del frontend para revisión local. No equivale a un despliegue de producción. Para producción se decidirá un hosting que sirva web y /api bajo el mismo origen y use HTTPS.

## Solución de problemas

- MongoDB no conecta: comprueba db:up, puerto 27017 y MONGODB_URI.
- Puerto ocupado: libera 4000/5173 o cambia PORT, VITE_PORT y API_PROXY_TARGET juntos.
- CORS_FORBIDDEN: configura el origen completo con esquema y puerto en WEB_ORIGIN.
- No se encuentra @pixel/contracts: usa los comandos raíz, que compilan contracts antes de arrancar o verificar.
- Un navegador no está instalado: ejecuta npx playwright install chromium.
- Si cambias versiones, regenera package-lock.json con npm install y vuelve a ejecutar los checks.
