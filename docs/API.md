# API y contratos compartidos — MVP 0.1

Estado: contratos Zod implementados; GET /api/health y GET /api/ready disponibles. Los endpoints de negocio de este documento siguen previstos, sin implementación.

## Convenciones públicas

- Prefijo `/api/v1`; JSON UTF-8. Web usa fetch con credenciales de mismo origen.
- IDs ObjectId serializados y fechas ISO UTC según [ENTITIES.md](ENTITIES.md).
- Respuesta correcta: `{ data: T }`.
- Error: `{ error: { code, message, requestId, fields? } }`; fields contiene errores de validación seguros.
- Un recurso ajeno o inexistente devuelve 404 con el mismo formato.
- Listados: `{ data: { items, nextCursor } }`; cursor opaco, orden estable, limit máximo 50.
- Registro/creación: 201; lectura/actualización/análisis/mensaje: 200; logout/eliminación de memoria: 204.
- No exponer documentos Mongoose directamente: mapear y validar DTO de respuesta.
- companyId se toma del path autorizado; no se acepta en body. IDs de propiedad, roles de mensaje y referencias activas se asignan en servidor.

## Límites iniciales

Se centralizarán en contracts, no duplicados como constantes divergentes:

| Entrada | Límite inicial |
| --- | --- |
| Email | Formato válido, máximo 254 caracteres |
| Contraseña | 12–128 caracteres; sin trim automático |
| Nombre de empresa/marca | 1–120 caracteres |
| Texto de descripción/audiencia/contexto | Máximo 2.000 caracteres por campo |
| Arrays de onboarding | Máximo 12 elementos, cada texto hasta 300 caracteres |
| Paleta onboarding | Máximo 6 colores HEX |
| Onboarding total | Hasta 20.000 caracteres de texto |
| Mensaje de chat | 1–4.000 caracteres |
| CreativeMemory | 1–1.000 caracteres |
| Historial enviado a IA | Hasta 20 mensajes completados recientes de esa conversación |
| Memorias enviadas a IA | Hasta 20 de la revisión vigente |
| Respuesta textual de IA | 1–8.000 caracteres |

El límite global HTTP será coherente con estos payloads. Además del límite por caracteres se ajusta el presupuesto de tokens al modelo elegido, preservando instrucciones y ADN.

## Auth

| Método y ruta | Entrada | Salida |
| --- | --- | --- |
| GET /auth/csrf | Sin body; crea sesión anónima si hace falta | token CSRF |
| POST /auth/register | email, displayName, password | PublicUser; establece sesión |
| POST /auth/login | email, password | PublicUser; rota sesión |
| POST /auth/logout | Sin body | Destruye sesión y cookie |
| GET /auth/me | Sin body | PublicUser autenticado |

Todas las mutaciones usan header `X-CSRF-Token` y origen permitido. No devolver tokens de sesión en JSON. 401 para sesión ausente/caducada o credenciales inválidas; 403 para CSRF inválido; 409 para email ya registrado; 429 para límite de intentos.

## Empresas y onboarding

| Método y ruta | Entrada | Salida |
| --- | --- | --- |
| GET /companies | cursor?, limit? | Empresas del usuario autenticado |
| POST /companies | name | CompanySummary en draft |
| GET /companies/:companyId | Sin body | CompanyDetail autorizado |
| PUT /companies/:companyId/onboarding | BrandOnboarding completo + expectedRevision | CompanyDetail con revisión nueva |

CompanySummary: id, name, onboardingRevision, analysisStatus, createdAt, updatedAt.

CompanyDetail añade onboarding, errorCode público y activeBrandDNAId/activeAvatarProfileId. No expone owner ajeno, attemptId, bloqueo interno ni errores del SDK.

expectedRevision impide que dos pestañas sobreescriban respuestas antiguas: CAS contra revisión actual; 409 REVISION_CONFLICT si cambió. Un guardado correcto incrementa revisión y vuelve a draft.

## Análisis y perfiles

| Método y ruta | Entrada | Salida |
| --- | --- | --- |
| POST /companies/:companyId/analysis | expectedRevision | Pareja de perfiles activos validada |
| GET /companies/:companyId/analysis | Sin body | status, onboardingRevision, errorCode |
| GET /companies/:companyId/brand-dna | Sin body | BrandDNADTO de la pareja activa vigente |
| GET /companies/:companyId/avatar-profile | Sin body | AvatarProfileDTO de la misma pareja |

POST es síncrono con timeout. No devuelve éxito antes de activar ambos perfiles. Una pérdida de conexión se resuelve consultando GET analysis, no iniciando automáticamente otra llamada al proveedor.

DTO de perfil: id, companyId, schemaVersion, onboardingRevision, generationId, contenido y timestamps; AvatarProfile añade brandDNAId y seed. Metadatos provider/model/promptVersion son internos.

Al leer perfiles actuales, verificar ready, revisión vigente y pareja coherente. Antes de ready se devuelve 409 BRAND_NOT_READY, aunque existan documentos de intentos incompletos.

## Conversaciones y mensajes

| Método y ruta | Entrada | Salida |
| --- | --- | --- |
| GET /companies/:companyId/conversations | cursor?, limit? | ConversationDTO[] paginado |
| POST /companies/:companyId/conversations | title? | ConversationDTO con pareja activa |
| GET /companies/:companyId/conversations/:conversationId/messages | cursor?, limit? | MessageDTO[] paginado |
| POST /companies/:companyId/conversations/:conversationId/messages | content, clientRequestId | userMessage y assistantMessage completados |

ConversationDTO: id, companyId, title, brandDNAId, avatarProfileId, onboardingRevision, createdAt, updatedAt. No expone bloqueo.

MessageDTO: id, companyId, conversationId, role, content, status, clientRequestId, replyToMessageId, brandDNAId, avatarProfileId, onboardingRevision, completedAt, timestamps. Sin metadatos del proveedor ni intentos/bloqueos internos. Solo exponer respuestas aceptadas por el CAS del mensaje user.

clientRequestId es UUID generado por web y se conserva al reintentar el mismo envío. Si ya está completado, devolver el mismo par sin llamar otra vez a IA. Si sigue activo, 409 TURN_IN_PROGRESS. Reintento fallido/expirado se reclama con un nuevo intento interno y solo una ejecución vigente puede finalizar. El mismo UUID con contenido diferente devuelve 409 REQUEST_CONFLICT.

Una revisión o pareja distinta de la vigente devuelve 409 STALE_CONVERSATION para envíos nuevos; si Company no está ready tampoco se permite enviar. El historial sigue autorizado. El historial enviado al proveedor excluye mensajes pendientes/fallidos y respuestas huérfanas.

## CreativeMemory básica

| Método y ruta | Entrada | Salida |
| --- | --- | --- |
| GET /companies/:companyId/memories | cursor?, limit? | Memorias de la revisión vigente |
| POST /companies/:companyId/memories | kind, content, sourceMessageId?, expectedRevision | CreativeMemoryDTO confirmado |
| DELETE /companies/:companyId/memories/:memoryId | Sin body | Elimina una memoria propia |

Guardar es un acto explícito de confirmación del usuario; el chat no llama a esta ruta automáticamente. La revisión procede de Company, comparada con expectedRevision. sourceMessageId, si existe, debe ser de esa empresa/revisión.

CreativeMemoryDTO: id, companyId, kind, content, sourceMessageId, onboardingRevision, confirmedAt y timestamps. No incluye memoria inferida.

## Salud y errores operativos

Rutas de infraestructura: GET `/api/health` comprueba proceso; GET `/api/ready` devuelve 200 si MongoDB está accesible y 503 si no. No exponen URI, clave ni datos de usuario.

| HTTP | Códigos principales | Comportamiento |
| --- | --- | --- |
| 400 | VALIDATION_ERROR | Corregir campos |
| 401 | UNAUTHENTICATED / INVALID_CREDENTIALS | Iniciar sesión |
| 403 | CSRF_INVALID | Renovar token/sesión |
| 404 | NOT_FOUND | Recurso ausente o ajeno |
| 409 | REVISION_CONFLICT / ANALYSIS_IN_PROGRESS / BRAND_NOT_READY | Actualizar estado antes de reintentar |
| 409 | STALE_CONVERSATION / TURN_IN_PROGRESS / REQUEST_CONFLICT | Crear conversación, esperar o corregir UUID |
| 429 | RATE_LIMITED | Respetar Retry-After |
| 502 | AI_INVALID_OUTPUT | No activar perfiles; error recuperable |
| 503 | AI_UNAVAILABLE / AI_NOT_CONFIGURED | Preservar datos; configurar o reintentar |
| 504 | AI_TIMEOUT | Marcar intento actual fallido, sin resultado parcial |
| 500 | INTERNAL_ERROR | requestId seguro; sin stack público |

## Paquete contracts previsto

Módulos: `common.ts`, `auth.ts`, `company.ts`, `brand-dna.ts`, `avatar-profile.ts`, `conversation.ts`, `message.ts`, `creative-memory.ts`, `api.ts` y `index.ts`.

Cada módulo exporta schemas y tipos inferidos, diferenciando request, DTO público y contenido de IA. Refinamientos validan límites, enums, HEX, parámetros geométricos y referencias de procedencia. Las comprobaciones con base de datos pertenecen a los servicios API, no a Zod.

Los schemas se implementarán en la etapa 1 como contratos; los modelos y endpoints llegarán con sus etapas funcionales.
