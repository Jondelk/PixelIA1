# Backlog técnico — Pixel MVP 0.1

## Regla de ejecución

Trabajar por etapas solicitadas. Este documento organiza el trabajo futuro; no autoriza avanzar automáticamente. Cada etapa empieza con inspección y propuesta de archivos, y termina con verificaciones y reporte de pendientes.

Estados: etapa 0 documentada; etapa 1 implementada con verificación registrada en VERIFICATION.md; etapas 2–7 pendientes. Cada etapa depende de las anteriores salvo trabajo documental independiente.

## Etapa 0 — Contexto maestro y diseño

Entregables:

- Inspección completa del repositorio.
- README actualizado y CLAUDE.md con reglas.
- MVP, arquitectura, siete entidades, API prevista y backlog por etapas.
- Riesgos, decisiones iniciales y criterios de aceptación.

Archivos: README.md, CLAUDE.md y los cinco documentos en docs.

Aceptación: separación BrandDNA/AvatarProfile, companyId y permisos formalizados; flujo de registro a chat explicado; exclusiones respetadas; enlaces locales y definiciones consistentes.

Verificación: revisar árbol, enlaces y contenido publicado. TypeScript, lint, tests y arranque no disponibles: todavía no existe código, configuración ni aplicaciones. No marcarlos como aprobados.

## Etapa 1 — Monorepo y contratos

Crear npm workspaces con apps/web, apps/api y packages/contracts. Fijar versiones compatibles y generar lockfile; usar TypeScript estricto.

Web: Vite React TS, Tailwind, R3F y Drei; pantalla base y manejo de error. API: Express TS, app/server separados, configuración y health/readiness. Añadir MongoDB/Mongoose y contratos Zod de las siete entidades/DTO sin implementar todavía el recorrido de negocio. La petición actual limita web al shell; React Three Fiber/Drei se instalarán al iniciar la etapa de avatar, evitando dependencias sin uso.

Archivos previstos: manifests raíz/workspaces, tsconfig, eslint, .gitignore, .env.example, src de web/api/contracts y documentación de desarrollo.

Añadir scripts raíz dev, build, typecheck, lint y test. Vitest para reglas de contratos y Supertest para API cuando corresponda. No crear tests de markup que dupliquen la implementación.

Aceptación: ambos procesos inician con configuración documentada; contratos no importan UI, Mongoose ni SDK; readiness informa si MongoDB falta.

Verificación: instalación limpia con lockfile, typecheck, lint, tests de validación relevantes, build y arranque web/API. No exigir IA para esta etapa.

## Etapa 2 — Auth y empresas aisladas

Implementar registro, login, logout, sesión cookie/Mongo, CSRF y límites de auth. Crear User/Company, autorización por propietario y UI para crear/seleccionar empresas.

Archivos previstos: módulos auth/companies, middleware de sesión/CSRF/empresa, modelos User/Company y features web correspondientes.

Aceptación: un usuario puede tener varias empresas; otro usuario no puede verlas ni modificarlas; cambiar de empresa vacía estado local; no se exponen hashes.

Verificación: typecheck/lint/tests; pruebas de registro/login/logout, sesión expirada, CSRF, email duplicado y acceso cruzado con dos usuarios y dos empresas; arranque con MongoDB.

## Etapa 3 — Onboarding y BrandDNA

Formulario textual validado, guardado con expectedRevision y estados. Crear modelo BrandDNA, prompts versionados, AIService y primer adaptador real tras seleccionar proveedor/modelo.

Generar y validar ADN con procedencia, inferencias y unknowns. Preparar orquestación/CAS de análisis. Durante esta etapa, BrandDNA aislado puede probarse internamente, pero Company no pasa a ready ni publica una pareja incompleta.

Archivos previstos: company/onboarding, brand, services/ai, schemas refinados y feature onboarding web.

Aceptación: datos persisten por empresa; análisis tiene límites/timeout; salida inválida falla; no se inventan hechos como si fueran aportados.

Verificación: typecheck/lint/tests; Zod rechaza salida incorrecta, revisión antigua no sobrescribe nueva, proveedor falla sin activar identidad; arranque. Fake para tests y una prueba real con credenciales para valorar ADN.

## Etapa 4 — AvatarProfile y activación de la pareja

Crear servicio/modelo AvatarProfile y traducción del BrandDNA a presets/parámetros. Guardar ambos perfiles inmutables y activar sus referencias juntas por CAS.

Archivos previstos: módulo avatar, orquestador brand, modelos/perfil, schemas y detalle de Pixel en web.

Aceptación: perfiles comparten empresa/generación/revisión; visualRationale referencia campos existentes del ADN; fallos parciales no dejan ready; reintentos simultáneos y expirados no pisan otro intento.

Verificación: typecheck/lint/tests; fallo del avatar después del ADN, fallo de persistencia parcial, dos intentos de misma revisión, timeout, cambio de onboarding y referencias de otra empresa. Café y startup producen perfiles distinguibles con razones.

## Etapa 5 — Render 3D procedural

Implementar cuatro presets simples, materiales/paleta/proporciones y movimiento idle permitido. Usar seed persistida y límites del contrato.

Archivos previstos: features/pixel, escena R3F, componentes de presets, estados/fallback y ajustes de UI.

Aceptación: se ve avatar 3D derivado del perfil; recargar conserva apariencia; resumen textual accesible; reduced-motion; sin WebGL el producto mantiene acceso al chat futuro.

Verificación: typecheck/lint/tests disponibles, build y arranque; prueba en navegador de presets, resize, parámetros extremos, fallback WebGL y error de carga. No generar modelos, video o voz.

## Etapa 6 — Chat contextual y memoria básica

Crear Conversation/Message/CreativeMemory, persistencia y contexto de IA solo de empresa autorizada. UI de chat textual y confirmación explícita de decisiones como memoria.

Definir e implementar finalización de turnos con bloqueo/intento, idempotencia y recuperación de escrituras parciales. Reusar requestId al reintentar; no servir asistentes huérfanos. Limitar contexto y excluir revisiones/memorias obsoletas.

Archivos previstos: módulos conversations/memory, reply/contexto AIService, schemas y features/chat web.

Aceptación: respuesta usa ADN propio, versiones utilizadas quedan registradas, historial persiste, solo hay una respuesta final por turno; memorias no se crean automáticamente; cambio de ADN exige conversación nueva.

Verificación: typecheck/lint/tests; acceso cruzado a conversación/mensaje/memoria, referencias cruzadas, prompt injection que pide datos ajenos, doble envío, mismo UUID con contenido diferente, timeout, respuesta tardía de intento vencido, fallo entre escrituras, recuperación parcial y cambio de empresa durante respuesta; prueba de chat con proveedor real y arranque completo.

## Etapa 7 — Verificación integral y entrega del MVP

Cerrar errores del recorrido sin añadir funcionalidades. Actualizar README con instalación, entorno, comandos, proveedor y límites observados.

Archivos previstos: correcciones acotadas de web/api/contracts, pruebas necesarias y docs de ejecución.

Aceptación: recorrido completo con dos marcas desde registro hasta avatar/chat, recarga y retorno; aislamiento comprobado; secretos fuera de repo/logs; estados de error recuperables.

Verificación: typecheck, lint, tests, build y arranque web/API/MongoDB desde instalación limpia. Prueba en navegador del recorrido con proveedor real; registrar resultado y configuración sin credenciales. Si un entorno bloquea un check, reportarlo como pendiente.

## Prioridades y dependencias

| Prioridad | Trabajo | Dependencia |
| --- | --- | --- |
| P0 | Base, contratos y arranque | Etapa 0 |
| P0 | Auth, empresas y aislamiento | Base |
| P0 | Onboarding y análisis | Auth/empresas |
| P0 | ADN/avatar coherentes | Onboarding + proveedor |
| P0 | Avatar 3D | Pareja válida |
| P0 | Chat contextual persistido | Pareja válida + auth |
| P1 | Memoria explícita mínima | Chat; no bloquea el primer recorrido |
| P0 | Prueba integral con dos empresas | Todas las piezas P0 |

## Pendientes de decisión

- Seleccionar proveedor/modelo antes de la etapa 3.
- Fijar límites de timeout/tokens/coste según esa integración.
- Elegir entorno de despliegue después del MVP local; sin añadir proveedor cloud en etapa 0.
- Ajustar presets con evidencia de marcas reales; no prometer generación 3D avanzada.

## Registro de esta entrega

Etapa 0: documentación del contexto, alcance, arquitectura, entidades, API y backlog. No se implementó ni inició ninguna aplicación. La verificación documental y la lectura del commit se reportan al entregar; las verificaciones ejecutables comienzan en etapa 1.
