# Arquitectura de Pixel — MVP 0.1

Estado: base técnica implementada en la etapa 1; auth, dominio, avatar e IA permanecen como diseño previsto. Véase [DEVELOPMENT.md](DEVELOPMENT.md).

## Decisiones iniciales

| Área | Decisión | Motivo |
| --- | --- | --- |
| Organización | Monorepo con npm workspaces | Compartir contratos sin infraestructura adicional |
| Interfaz | React + Vite + TypeScript + Tailwind CSS | Formularios, selección de empresa, estados y chat |
| Avatar | React Three Fiber + Drei, geometría procedural | Probar traducción del ADN sin generación avanzada de modelos |
| API | Node.js + Express + TypeScript | Un solo proceso para auth, empresas, análisis y chat |
| Persistencia | MongoDB + Mongoose | Documentos de onboarding, perfiles y conversaciones |
| Validación | Zod en contracts y límites de la API | Validar entradas, DTO y salida de IA |
| Acceso | Un propietario por empresa | Aislamiento sencillo; sin equipos ni roles adicionales |
| Autenticación | Sesión opaca en cookie HttpOnly, almacenada en MongoDB | Revocación de logout sin tokens en localStorage |
| IA | AIService y adaptador de proveedor | Sustituir modelo/proveedor sin alterar servicios de dominio |
| Comunicación | HTTP JSON sin streaming | Reducir estados y complejidad inicial |
| Ejecución de análisis | Síncrona con timeout y estado persistido | Sin workers, microservicios ni colas |

## Estructura objetivo

Este árbol describe archivos futuros. No se crean aplicaciones vacías en la etapa 0.

```text
/
├── package.json                  # workspaces y scripts de verificación
├── package-lock.json
├── tsconfig.base.json
├── eslint.config.js
├── .gitignore
├── .env.example                  # nombres y valores de ejemplo sin secretos
├── CLAUDE.md
├── README.md
├── apps/
│   ├── web/
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   └── src/
│   │       ├── app/              # rutas, sesión y empresa activa
│   │       ├── features/
│   │       │   ├── auth/
│   │       │   ├── companies/
│   │       │   ├── onboarding/
│   │       │   ├── pixel/        # escena 3D y componentes de presets
│   │       │   └── chat/
│   │       └── lib/              # cliente HTTP y manejo de errores
│   └── api/
│       ├── package.json
│       └── src/
│           ├── app.ts           # Express sin listen, para pruebas
│           ├── server.ts        # Mongo, entorno, listen y cierre ordenado
│           ├── config/
│           ├── middleware/      # sesión, CSRF, autorización y errores
│           ├── modules/
│           │   ├── auth/
│           │   ├── companies/
│           │   ├── brand-dna/
│           │   ├── avatars/
│           │   ├── conversations/
│           │   └── creative-memory/
│           └── services/ai/     # interfaz, adaptador y ensamblado de contexto
├── packages/
│   └── contracts/
│       ├── package.json
│       └── src/                 # schemas Zod, DTO y tipos inferidos
└── docs/
    ├── MVP.md
    ├── ARCHITECTURE.md
    ├── ENTITIES.md
    ├── API.md
    └── BACKLOG.md
```

Usar módulos por función con rutas, servicio y modelo donde sea necesario. No crear capas genéricas, repositorios abstractos o contenedores de inyección sin una necesidad concreta.

## Responsabilidades y dependencias

```mermaid
flowchart LR
  User[Usuario] --> Web[apps/web]
  Web -->|HTTP JSON con sesión| API[apps/api]
  Contracts[packages/contracts: Zod y DTO] -.-> Web
  Contracts -.-> API
  API --> DB[(MongoDB mediante Mongoose)]
  API --> AI[AIService]
  AI --> Adapter[Adaptador de proveedor]
  Adapter --> Provider[Proveedor IA]
  Web --> Scene[Escena 3D procedural]
```

- Web presenta formularios, perfiles y conversaciones. Renderiza AvatarProfile; no calcula permisos ni llama directamente a IA.
- API autentica, autoriza, valida, construye contexto, persiste y controla generación.
- Contracts depende de Zod y no importa React, Express, Mongoose ni SDK del proveedor.
- Los tipos públicos se infieren de schemas Zod. Los modelos internos de MongoDB permanecen en API.
- MongoDB guarda datos y sesiones. El proveedor solo recibe el contexto mínimo de la empresa autorizada.

## Aislamiento por empresa

Todas las rutas de empresa siguen este orden:

1. Validar sesión y formato de parámetros.
2. Resolver Company con `{ _id: companyId, ownerUserId: session.userId }`.
3. Construir un contexto autorizado `{ userId, companyId }` exclusivamente en servidor.
4. Consultar, actualizar o borrar recursos con `companyId` además de su identificador.
5. Validar que referencias enlazadas pertenecen a la misma empresa antes de persistirlas.
6. Construir contexto de IA con esos mismos filtros; nunca ejecutar una búsqueda global de mensajes o memorias.

Un recurso inexistente o de otro propietario devuelve 404 indistinguible. Los campos de propiedad, estado, IDs activos y trazabilidad no son editables por DTO del cliente. Zod debe rechazar campos extra en payloads mutables.

Cambiar la empresa activa en web vacía estados/cachés de chat y cancela peticiones pendientes. Antes de mostrar una respuesta tardía se comprueba la empresa y conversación a las que pertenece. Las claves de caché incluyen companyId.

Mongoose no impone integridad referencial entre colecciones. Es responsabilidad de los servicios y de sus tests comprobar empresa, perfil y conversación. companyId tampoco sustituye la autorización por usuario.

## Auth y transporte

- Hash de contraseña con `crypto.scrypt`, salt aleatorio por usuario, parámetros explícitos y comparación segura; sin contraseña reversible ni contraseña en logs.
- Email normalizado e índice único; PublicUser excluye passwordHash y salt.
- Sesión mediante middleware Express y almacén MongoDB; es infraestructura, no una octava entidad de negocio.
- Rotar sesión al login/registro, destruirla al logout y aplicar caducidad.
- Cookie HttpOnly, SameSite=Lax, Secure en producción y Path=/; clave de firma solo en servidor.
- Desarrollo: Vite proxy de `/api` a Express. Producción: web/API bajo el mismo origen mediante proxy.
- Operaciones mutables requieren token CSRF asociado a sesión y comprobación de origen permitido. Login y registro también se protegen mediante una sesión anónima.
- Limitar intentos de auth, peticiones de IA y tamaños de body. El MVP de un proceso permite límites en memoria; documentar que no coordinan varias instancias.
- No habilitar CORS abierto con credenciales. HTTP local para desarrollo y HTTPS en producción.
- Errores públicos no incluyen stack, secretos ni detalles crudos del proveedor.

## Servicio de IA

Interfaz conceptual interna:

```ts
interface AIService {
  generateBrandDNA(input: BrandAnalysisInput): Promise<BrandDNAContent>;
  generateAvatarProfile(input: AvatarDerivationInput): Promise<AvatarProfileContent>;
  reply(input: BrandChatContext): Promise<AssistantReply>;
}
```

Los tipos de contenido y resultado se validarán en contracts. Los inputs internos incluyen exclusivamente onboarding o perfiles/historial/memorias autorizados. Las funciones no aceptan un companyId para buscar libremente en la base de datos: el servicio de dominio resuelve los datos previamente.

El adaptador encapsula SDK, modelo, autenticación, parámetros, timeout y conversión de respuesta. Los prompts versionados y el ensamblado del contexto viven en API. Registrar proveedor, modelo y versión de prompt en metadatos internos de los resultados.

Validar JSON estructurado con Zod después de recibirlo; no usar casting TypeScript como validación. Permitir a lo sumo un intento de reparación o reintento transitorio dentro del tiempo total. Una segunda salida inválida falla explícitamente. Cancelar la llamada cuando venza el presupuesto del servidor.

El onboarding y los mensajes son datos delimitados. No pueden sustituir instrucciones del sistema, seleccionar otro companyId ni ejecutar herramientas. El MVP no concede al modelo navegación, ejecución de código ni acceso directo a MongoDB.

Un fake determinista existe solo para tests/desarrollo explícito; mostrar ese modo y no presentarlo como análisis real. Proveedor/modelo de producción quedan pendientes de elección, sin instalar varios SDK por adelantado.

## Generación coherente de identidad y avatar

Company mantiene `onboardingRevision`, `analysis.status`, `analysis.attemptId`, `analysis.expiresAt` y dos referencias activas.

1. Guardar onboarding válido incrementa la revisión en una operación atómica, vuelve a draft e invalida un intento en curso.
2. Reclamar el análisis mediante compare-and-set sobre empresa/revisión/estado; asignar UUID de intento y expiración. Un intento vigente simultáneo devuelve 409.
3. Capturar onboarding y revisión. Generar BrandDNA, validarlo y asignarle un ID de servidor.
4. Generar AvatarProfile a partir de ese BrandDNA validado. Validar preset, límites, vínculo y razones visuales.
5. Solo después de validar ambos contenidos, persistir documentos inmutables con el mismo companyId, generationId y onboardingRevision. AvatarProfile referencia ese BrandDNA exacto.
6. Activar las dos referencias mediante UNA actualización atómica de Company condicionada por companyId, propietario, revisión, intento, estado analyzing y expiración vigente.
7. Si el filtro no coincide, no activar resultados obsoletos. Si falla el proveedor o persistencia, marcar failed solo si sigue siendo el intento actual.

Los perfiles de un intento incompleto pueden quedar sin referencia activa. No se sirven como perfiles actuales y no afectan conversaciones previas. Una limpieza futura debe conservar todo perfil activo o referenciado; no se introduce una tarea de limpieza en esta etapa.

No se depende de transacciones multi-documento ni de replica set para el recorrido básico. La integridad pública depende de activar ambos IDs en un único documento Company, tras persistir y comprobar la pareja.

Si el cliente pierde conexión, consulta Company/estado. La expiración se compara con la hora del servidor. Un intento analyzing expirado puede reclamarse con un nuevo attemptId mediante compare-and-set; la llamada antigua no puede activar nada ni marcar failed al nuevo intento. Expiración y timeout se configuran de forma coherente.

Si la misma revisión ya está ready, repetir análisis devuelve la pareja activa sin coste adicional. Regenerar requiere una revisión nueva de onboarding; no es una funcionalidad automática.

## Avatar 3D

AvatarProfile selecciona un preset finito: `coffee-bean`, `geometric`, `architectural` u `organic`. Las geometrías primitivas viven en web; perfil y render se mantienen separados.

- Parámetros acotados: proporciones, paleta HEX, material, redondeo, expresión y movimiento idle.
- Semilla persistida y combinación determinista: recargar produce la misma apariencia.
- Razones visuales vinculan cada decisión a campos concretos del BrandDNA.
- Ninguna salida del modelo incluye código, rutas externas, shaders o URLs arbitrarias.
- React presenta una escena accesible con resumen textual, controles de carga/error y respeto a reduced-motion.
- Sin WebGL, mostrar el resumen del Pixel y permitir el chat; no afirmar que se renderizó 3D.

Los presets personalizan el avatar; no garantizan geometría exclusiva entre todas las empresas. El criterio de éxito es derivación coherente, distinguible y persistente, no generación avanzada de modelos.

## Chat y memoria

Al crear Conversation se fijan las referencias activas a BrandDNA y AvatarProfile. Cada Message registra esos mismos IDs. Antes de enviar se comprueba Company ready, revisión vigente y pareja activa igual a la de la conversación. Guardar una nueva revisión de onboarding bloquea envíos con la anterior, incluso si su análisis falla; el historial se puede leer. Tras activar el ADN nuevo se crea una conversación nueva.

Contexto, en orden: instrucciones de Pixel → BrandDNA validado → comportamiento permitido del AvatarProfile → CreativeMemory confirmada y vigente → mensajes recientes de la misma conversación → mensaje actual. Los hechos pertenecen a BrandDNA; apariencia y comportamiento visual a AvatarProfile.

Limitar longitud de mensaje, número de memorias e historial y presupuesto de contexto. Preservar reglas y ADN; recortar mensajes antiguos antes de truncar identidad. No incluir datos de otros chats o empresas.

Un `clientRequestId` UUID identifica el turno y un `attemptId` identifica cada ejecución. La API serializa turnos por conversación con un bloqueo persistido de expiración. El mensaje de usuario conserva intento vigente, expiración y estado pending/completed/failed; cada candidata del asistente lleva attemptId y replyToMessageId.

Persistir la candidata no la publica. Una actualización CAS del mensaje user comprueba intento, estado pending y expiración, y fija completed, acceptedAttemptId y assistantMessageId juntos. La lectura solo publica la candidata referenciada por ese mensaje completed y con el mismo intento aceptado. Un reintento terminado devuelve esa misma pareja; una ejecución vencida no puede cambiarla. Liberar el bloqueo de conversación también exige su intento vigente. No se promete ejecución del proveedor exactamente una vez.

Una respuesta fallida muestra error recuperable; no se guarda como contenido del asistente ni se convierte en memoria. Si hay escritura parcial, mostrar solo la pareja aceptada por CAS como turno final. Candidatas no aceptadas no entran en historial de IA. La implementación y recuperación se prueban en la etapa de chat; no se requiere atomicidad entre documentos.

CreativeMemory contiene texto confirmado explícitamente por el usuario. No hay extracción automática ni vector DB. Al guardar se valida empresa y, si existe, mensaje fuente; se fija onboardingRevision. Después de cambiar onboarding, las memorias antiguas se excluyen del contexto hasta una nueva confirmación.

## Entorno y verificación previstos

Variables de API: `PORT`, `MONGODB_URI`, `SESSION_SECRET`, `WEB_ORIGIN`, `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`, `AI_TIMEOUT_MS`. Web usa rutas relativas `/api`; ninguna clave privada lleva prefijo `VITE_`.

Se definirán límites de entrada e historial en contracts y límites operativos en config. La API valida entorno al arrancar. El endpoint de readiness comprueba MongoDB sin revelar su URI; ausencia de clave de IA bloquea análisis/chat con error de configuración, no auth ni edición de onboarding.

La etapa 1 añade scripts raíz `dev`, `build`, `typecheck`, `lint` y `test`. Vitest y Supertest cubren reglas de dominio/API; el recorrido web/3D se verificará en navegador. No se exige una plataforma adicional de E2E para esta etapa documental.

La etapa 0 fue documental; la etapa 1 incorpora aplicaciones y comandos ejecutables. Los módulos de negocio y el servicio de IA aún no están implementados. Véase [BACKLOG.md](BACKLOG.md) para comprobaciones por etapa.
