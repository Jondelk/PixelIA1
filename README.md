# Pixel

Director Creativo asistido por IA para empresas. Cada empresa tiene su propio Pixel: conocimiento, personalidad, criterio creativo y un avatar 3D derivados de su ADN de marca.

## Estado actual

Etapa 0: contexto maestro y diseño del MVP 0.1. El repositorio todavía no contiene aplicaciones, paquetes ejecutables, dependencias ni pruebas. La arquitectura y los contratos descritos son el plan de implementación, no funcionalidades ya disponibles.

## Documentación

- [CLAUDE.md](CLAUDE.md): reglas de trabajo y contexto maestro para colaboradores, incluidos Claude y Codex.
- [MVP](docs/MVP.md): alcance, recorrido completo y criterios de aceptación.
- [Arquitectura](docs/ARCHITECTURE.md): monorepo, responsabilidades, aislamiento y proveedor de IA.
- [Entidades](docs/ENTITIES.md): datos, relaciones, restricciones e índices.
- [API y contratos](docs/API.md): límites compartidos y endpoints previstos.
- [Backlog](docs/BACKLOG.md): etapas, dependencias y validación.

## Recorrido objetivo

Registro/login → crear empresa → onboarding → análisis → BrandDNA → AvatarProfile → avatar 3D → chat contextual de esa empresa.

## Stack previsto

Web: React, Vite, TypeScript, Tailwind CSS, React Three Fiber y Drei.

API: Node.js, Express, TypeScript, MongoDB, Mongoose y Zod.

Monorepo con npm workspaces: `apps/web`, `apps/api`, `packages/contracts` y `docs`.

## Desarrollo

Los comandos de instalación, desarrollo y verificación se añadirán al crear el monorepo en la etapa 1. Por ahora no existen `npm run dev`, `typecheck`, `lint` ni `test`. No se necesitan credenciales para leer esta documentación.
