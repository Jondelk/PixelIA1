# Pixel

Director Creativo asistido por IA para empresas. Cada empresa tendrá su propio Pixel: identidad, criterio creativo y avatar derivados de su ADN de marca.

## Estado actual

Base técnica del MVP 0.1: monorepo npm con web, API y contratos compartidos. La interfaz presenta un shell oscuro responsive y pantallas vacías. La API implementa health/readiness, conexión MongoDB, CORS, logging y errores centralizados.

Auth, CRUD de empresas, onboarding, análisis de IA, avatar 3D y chat son etapas posteriores. No hay datos de ejemplo ni funcionalidades simuladas.

## Inicio rápido

Requisitos: Node.js 22.12 o superior dentro de la rama 22, npm 10 y MongoDB 8 local o Docker Compose v2.

```bash
git clone https://github.com/Jondelk/PixelIA1.git
cd PixelIA1
cp .env.example .env
npm ci
npm run db:up
npm run dev
```

Web: http://localhost:5173

API: http://127.0.0.1:4000/api/health

```json
{"status":"ok","service":"pixel-api"}
```

Si ya tienes MongoDB, omite db:up y configura MONGODB_URI en .env.

## Comandos

| Comando | Resultado |
| --- | --- |
| npm run dev | Contracts watch, API y Vite juntos |
| npm run dev:api | Compila contracts e inicia API |
| npm run dev:web | Compila contracts e inicia web |
| npm run typecheck | TypeScript de los tres workspaces y pruebas de navegador |
| npm run lint | ESLint |
| npm test | Tests de contratos y API |
| npm run build | Compila contracts/API y genera web dist |
| npm run test:smoke | Arranca builds, comprueba MongoDB y proxy; requiere build previo |
| npm run test:e2e | Prueba shell en Chromium desktop/móvil; requiere MongoDB y navegador instalado |
| npm run db:down | Detiene MongoDB sin borrar datos |

## Documentación

- [Reglas y contexto maestro](CLAUDE.md)
- [MVP](docs/MVP.md)
- [Arquitectura](docs/ARCHITECTURE.md)
- [Entidades](docs/ENTITIES.md)
- [API y contratos](docs/API.md)
- [Backlog](docs/BACKLOG.md)
- [Desarrollo local](docs/DEVELOPMENT.md)
- [Verificación de esta etapa](docs/VERIFICATION.md)
