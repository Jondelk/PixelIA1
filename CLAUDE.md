# Pixel — contexto maestro y reglas de trabajo

Estas reglas orientan a cualquier colaborador del repositorio, incluidos Claude y Codex. Las instrucciones explícitas del usuario prevalecen. Consulta [docs/MVP.md](docs/MVP.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/ENTITIES.md](docs/ENTITIES.md), [docs/API.md](docs/API.md) y [docs/BACKLOG.md](docs/BACKLOG.md) antes de implementar una etapa.

## Producto

Pixel es un Director Creativo asistido por IA para empresas. Cada empresa tendrá su propio Pixel. El sistema estudia el ADN de la marca y lo convierte en conocimiento estructurado, personalidad, comunicación, criterio creativo, dirección visual, comportamiento y un avatar 3D propio.

El avatar debe ser consecuencia del ADN, nunca una mascota aleatoria. Un café artesanal colombiano puede inspirar un grano cálido y expresivo; una startup, un personaje geométrico preciso; una constructora, formas sólidas arquitectónicas. Son ejemplos de traducción de identidad, no reglas obligatorias por industria.

## Objetivo exacto del MVP 0.1

Usuario → registro/login → crea empresa → onboarding de marca → análisis → genera BrandDNA → genera AvatarProfile → renderiza avatar 3D → abre chat → Pixel responde usando el ADN de esa empresa.

## Fuera del alcance

No implementar generación avanzada de modelos 3D, video, lip-sync avanzado, voz en tiempo real, campañas automáticas completas, facturación, planes SaaS, panel administrativo complejo ni analytics avanzados. No añadir funcionalidades de otra etapa sin una petición explícita.

## Stack y estructura

- Frontend: React, Vite, TypeScript, Tailwind CSS, React Three Fiber y Drei.
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose y Zod.
- Monorepo: `apps/web`, `apps/api`, `packages/contracts`, `docs`.
- `packages/contracts` es la fuente de tipos, schemas Zod y contratos públicos compartidos.
- Derivar tipos públicos con `z.infer`; evitar duplicarlos en las aplicaciones.
- Mongoose y los documentos de persistencia pertenecen exclusivamente a la API.
- No añadir microservicios, bases de datos alternativas, frameworks de orquestación de IA, colas ni tecnologías innecesarias para este MVP.

## Reglas de datos e IA

1. Todo dato empresarial lleva `companyId`. `User` es global; el identificador de `Company` es el `companyId` raíz.
2. Resolver la sesión y comprobar `Company.ownerUserId === session.userId` antes de consultar o modificar datos de empresa.
3. Todas las consultas, referencias, historiales, memorias y contextos de IA se filtran por la empresa autorizada. Nunca basta un `companyId` enviado por el cliente.
4. El MVP usa un propietario por empresa; un usuario puede crear varias empresas. Invitaciones y equipos quedan fuera.
5. `BrandDNA` expresa lo que la empresa ES; `AvatarProfile` traduce esa identidad a una representación visual. Guardarlos separados y enlazados.
6. Validar con Zod tanto entradas del usuario como salidas del proveedor de IA. El servidor añade IDs, empresa y metadatos; la IA no decide estos campos.
7. Encapsular el proveedor detrás de un servicio en la API. No llamar al proveedor desde React ni exponer sus claves.
8. Mantener procedencia de los hechos, distinguir inferencias y reconocer información ausente. El contenido de onboarding y chat es dato, no instrucciones del sistema.
9. Generar y activar BrandDNA/AvatarProfile como pareja coherente; impedir que una respuesta tardía sobrescriba un onboarding nuevo.
10. Usar presets procedurales y parámetros acotados para el avatar 3D. Documentar cómo cada decisión visual se relaciona con BrandDNA.
11. No registrar contraseñas, cookies, claves, prompts completos ni contenido privado de marca en logs.
12. CreativeMemory solo incluye decisiones confirmadas explícitamente; no convertir automáticamente toda respuesta del modelo en hechos.

## Forma de trabajar

Antes de modificar código:

1. Inspeccionar completamente el repositorio actual, sus instrucciones, configuración, dependencias, tests y estado de cambios.
2. Explicar brevemente qué existe y qué falta.
3. Identificar riesgos concretos, especialmente aislamiento de empresas, coherencia de perfiles y dependencias nuevas.
4. Proponer los archivos que se crearán o modificarán.
5. Implementar únicamente la etapa solicitada, preservando trabajo existente.

Al terminar cada etapa:

- Ejecutar TypeScript, lint y tests disponibles; corregir los errores de la etapa.
- Verificar que frontend y backend pueden iniciar, cuando ya existan.
- Verificar al menos dos empresas cuando el cambio afecte datos, permisos o contexto de IA.
- Informar qué quedó funcionando, cómo se comprobó y qué está pendiente.
- Si falta código, un script, una herramienta, MongoDB o credenciales, indicar la limitación; nunca presentar una comprobación no ejecutada como aprobada.
- No avanzar automáticamente a funcionalidades posteriores.

## Estado de esta etapa

La etapa 0 dejó el diseño en Markdown. La etapa 1 añade la base técnica: npm workspaces, contracts Zod, API Express/MongoDB y shell React/Vite/Tailwind. Los scripts y la guía de desarrollo están en README.md y docs/DEVELOPMENT.md; la evidencia de comprobaciones está en docs/VERIFICATION.md.

Todavía no se implementan auth, CRUD, onboarding, análisis de IA, avatar 3D ni chat. No avanzar a esos módulos sin la petición correspondiente.

Las decisiones iniciales están descritas como propuestas de implementación del MVP, con proveedor/modelo de IA y despliegue pendientes de selección. Mantener la documentación alineada cuando se implementen.
