# Verificación — base técnica Pixel

La base técnica se ejecutó y comprobó en GitHub Actions con Node.js 22, MongoDB 8 y Chromium. Esta sesión no dispone de terminal local; la ejecución documentada corresponde al runner de CI del repositorio.

## Evidencia

- Código verificado: [babdef0](https://github.com/Jondelk/PixelIA1/commit/babdef06bccf94ff39cced001f4bc685ce578e07).
- Ejecución completa aprobada: [Pixel foundation — 37402247671](https://github.com/Jondelk/PixelIA1/actions/runs/37402247671).
- Fecha de ejecución: 2026-10-06.

| Comprobación | Resultado |
| --- | --- |
| Instalación de dependencias y generación de lockfile | Aprobada |
| TypeScript de web, API, contracts y pruebas E2E | Aprobado |
| ESLint | Aprobado |
| Tests de contratos | 11 aprobados |
| Tests de API y configuración | 26 aprobados |
| Build de los tres workspaces | Aprobado |
| API compilada y conexión real con MongoDB | Aprobadas |
| GET /api/health y GET /api/ready | Aprobados |
| Frontend compilado y proxy /api | Aprobados |
| Navegador Chromium, escritorio y móvil | 6 pruebas aprobadas |
| npm audit, incluidas dependencias de desarrollo | 0 vulnerabilidades reportadas |

Playwright verifica las siete rutas, recarga directa, navegación global y contextual, menú móvil con Escape, ausencia de desbordamiento horizontal y errores de página, y health/readiness a través del proxy real. Los tests de API comprueban errores normalizados, CORS, validación de entorno y logging seguro.

El workflow permanente usa `npm ci` con el lockfile versionado y repite TypeScript, lint, tests, build, arranque de builds, navegador y auditoría en cada push/PR. Consultar el estado de Actions del commit actual para la evidencia de instalación limpia de ese commit.

## Límites de esta verificación

No es una validación de funcionalidades de negocio: login, empresas, onboarding, IA, avatar 3D, chat y persistencia de sus entidades siguen pendientes. Los módulos backend reservan sus rutas y no exponen endpoints de negocio.

El arranque integrado usa MongoDB como servicio de CI. El comando local `npm run db:up` configura el mismo MongoDB 8 en Compose y espera su healthcheck; la ejecución local de Docker Compose no se realizó en esta sesión.

No se configuró ni verificó un despliegue de producción. El procedimiento local completo está en [DEVELOPMENT.md](DEVELOPMENT.md).
