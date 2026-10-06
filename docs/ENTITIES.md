# Entidades de Pixel — MVP 0.1

Estado: los contratos públicos y contenidos de estas entidades se implementan como schemas Zod en packages/contracts. Los modelos Mongoose de negocio siguen pendientes; esta etapa conecta MongoDB sin persistir entidades.

## Convenciones

- Persistencia: MongoDB ObjectId para IDs y Date UTC para fechas.
- API: ID como string hexadecimal de 24 caracteres; fechas ISO 8601 UTC.
- Todo documento tiene `_id`, `createdAt` y `updatedAt`. Los perfiles generados son inmutables.
- `schemaVersion: 1` describe la forma del contenido. `onboardingRevision` es una revisión creciente de los datos de marca. `generationId` es el UUID de un intento de análisis. Son conceptos distintos.
- `User` es global. `Company._id` es el companyId raíz. Las otras cinco entidades tienen companyId obligatorio e inmutable.
- Nunca aceptar IDs, propietario, metadatos de generación o referencias activas desde contenido generado por IA.
- Public DTOs usan schemas Zod estrictos. Los modelos de persistencia no se exportan a web.

## Relaciones

```mermaid
erDiagram
  User ||--o{ Company : owns
  Company ||--o{ BrandDNA : has
  Company ||--o{ AvatarProfile : has
  BrandDNA ||--o{ AvatarProfile : derives
  Company ||--o{ Conversation : has
  Conversation ||--o{ Message : contains
  Company ||--o{ CreativeMemory : remembers
  BrandDNA ||--o{ Conversation : contextualizes
  AvatarProfile ||--o{ Conversation : represents
```

Los enlaces activos de Company apuntan a una pareja BrandDNA/AvatarProfile de la misma generación. El historial puede conservar perfiles antiguos. Una referencia ObjectId no acredita propiedad ni coherencia.

## 1. User

| Campo | Tipo | Regla |
| --- | --- | --- |
| email | string | Obligatorio, normalizado, único |
| displayName | string | Obligatorio, 1–100 caracteres |
| passwordHash | string | Privado; hash scrypt con parámetros |
| passwordSalt | string | Privado; aleatorio por usuario |

Índice único: `email`.

PublicUser expone solo id, email, displayName y timestamps. No enviar hash, salt, sesión ni datos de otras empresas. El registro de equipos no pertenece al MVP.

## 2. Company

| Campo | Tipo | Regla |
| --- | --- | --- |
| ownerUserId | ObjectId → User | Derivado de la sesión, inmutable |
| name | string | 1–120 caracteres; nombre visible |
| onboarding | BrandOnboarding o null | null al crear; formulario validado al guardar |
| onboardingRevision | integer | 0 al crear; +1 en cada guardado válido |
| analysis.status | draft / analyzing / ready / failed | Estado administrado por servidor |
| analysis.attemptId | UUID o null | Intenta evitar activaciones tardías |
| analysis.expiresAt | Date o null | Límite del intento en curso |
| analysis.errorCode | string permitida o null | Sin mensaje crudo del proveedor |
| activeBrandDNAId | ObjectId → BrandDNA o null | Solo servidor |
| activeAvatarProfileId | ObjectId → AvatarProfile o null | Se activa junto con BrandDNA |

Índice: `{ ownerUserId: 1, createdAt: -1 }`.

BrandOnboarding:

| Campo | Tipo | Requerido para analizar |
| --- | --- | --- |
| brandName | string | Sí |
| industry | string | Sí |
| description | string | Sí |
| offerings | string[] | Sí, al menos una |
| audience | string | Sí |
| values | string[] | Sí, al menos uno |
| differentiators | string[] | Sí, al menos uno |
| countryContext | string o null | No |
| purpose | string o null | No |
| desiredPersonality | string[] | No |
| communicationTone | string o null | No |
| vocabularyToAvoid | string[] | No |
| visualReferences | string[] | No, descripciones textuales |
| colors | HexColor[] | No |
| visualRestrictions | string[] | No |
| creativeGoals | string[] | No |
| positiveExamples | string[] | No |
| negativeExamples | string[] | No |

Los campos opcionales usan null o [] de forma normalizada, no strings vacíos ambiguos. El MVP guarda el formulario completo válido; no exige autosave parcial.

## 3. BrandDNA

Metadatos: companyId, schemaVersion, onboardingRevision, generationId y `generation: { provider, model, promptVersion }`. Los metadatos del proveedor son internos.

Contenido conceptual, a validar en Zod:

```ts
type BrandDNAContent = {
  knowledge: {
    summary: string;
    industry: string;
    offerings: string[];
    audience: string;
    values: string[];
    purpose: string | null;
    differentiators: string[];
    marketContext: string | null;
    knownFacts: string[];
  };
  personality: {
    archetype: string;
    traits: string[];
    description: string;
  };
  communication: {
    tone: string[];
    vocabulary: string[];
    avoid: string[];
    examplePhrases: string[];
  };
  creativeCriteria: {
    principles: string[];
    preferredDirections: string[];
    avoid: string[];
  };
  visualDirection: {
    styleKeywords: string[];
    palette: string[];             // HEX validado
    shapes: string[];
    materials: string[];
    avoid: string[];
  };
  behavior: {
    role: string;
    interactionStyle: string[];
    boundaries: string[];
  };
  provenance: Array<{
    path: string;                 // ruta existente en el contenido
    onboardingFields: string[];   // campos existentes de origen
    kind: "provided" | "inferred";
    rationale: string;
  }>;
  unknowns: string[];
};
```

Toda afirmación factual y cada criterio usado para derivar el avatar tienen procedencia. Una inferencia creativa se etiqueta como inferred; no se convierte en un hecho de empresa. purpose/marketContext pueden ser null si no hay evidencia. unknowns explicita información faltante.

Índices: único `{ companyId: 1, generationId: 1 }`; consulta por `{ companyId: 1, onboardingRevision: -1 }`.

## 4. AvatarProfile

Metadatos: companyId, brandDNAId, schemaVersion, onboardingRevision, generationId y generation del proveedor. brandDNAId apunta al documento exacto usado para derivar el perfil.

```ts
type AvatarProfileContent = {
  displayName: string;
  concept: string;
  preset: "coffee-bean" | "geometric" | "architectural" | "organic";
  palette: {
    primary: string;              // #RRGGBB
    secondary: string;
    accent: string;
  };
  geometry: {
    scale: number;                // 0.5–1.5
    width: number;                // 0.5–1.5
    height: number;               // 0.5–1.5
    roundness: number;            // 0–1, interpretación por preset
  };
  material: {
    finish: "matte" | "soft" | "metallic";
    roughness: number;            // 0–1
    metalness: number;            // 0–1
  };
  expression: "warm" | "neutral" | "confident" | "curious";
  idleMotion: "still" | "gentle-float" | "subtle-breathe";
  interactionTraits: string[];
  visualRationale: Array<{
    decision: string;             // campo concreto del perfil
    brandDNAPaths: string[];      // rutas existentes del DNA
    reason: string;
  }>;
};
```

El servidor añade `seed`, integer no negativo persistido, para pequeñas variaciones deterministas. La IA no suministra código, URLs, modelos ni assets ejecutables.

El servicio valida que cada decisión de preset, paleta, forma, material y expresión tiene al menos una razón con referencia real al ADN. Un preset no se asigna solo por sector si contradice valores o personalidad.

Índices: único `{ companyId: 1, generationId: 1 }`; `{ companyId: 1, brandDNAId: 1 }`.

## 5. Conversation

| Campo | Tipo | Regla |
| --- | --- | --- |
| companyId | ObjectId → Company | Obligatorio |
| createdByUserId | ObjectId → User | Propietario autenticado |
| title | string | 1–120 caracteres; valor inicial sencillo |
| brandDNAId | ObjectId → BrandDNA | Snapshot de la pareja activa al crear |
| avatarProfileId | ObjectId → AvatarProfile | Debe derivarse de ese DNA |
| onboardingRevision | integer | La de ambos perfiles |
| pendingRequestId | UUID o null | Turno de chat en curso |
| pendingAttemptId | UUID o null | Identifica ejecución concreta del turno |
| pendingUntil | Date o null | Expiración del bloqueo |

Índice: `{ companyId: 1, updatedAt: -1 }`.

Solo una respuesta simultánea por conversación. Una revisión de onboarding distinta o pareja anterior permite lectura; POST de mensajes devuelve STALE_CONVERSATION y requiere esperar a ready y crear otra con perfiles actuales.

## 6. Message

| Campo | Tipo | Regla |
| --- | --- | --- |
| companyId | ObjectId → Company | Igual al de Conversation |
| conversationId | ObjectId → Conversation | Referencia validada |
| role | user / assistant | El cliente solo envía contenido de user |
| content | string | Texto limitado y escapado al renderizar |
| clientRequestId | UUID | Identifica un turno y sus reintentos |
| status | pending / completed / failed | user sigue el turno; assistant es candidata completed hasta aceptación |
| attemptId | UUID | Ejecución concreta; servidor |
| attemptExpiresAt | Date o null | user pendiente; hora del servidor |
| acceptedAttemptId | UUID o null | user completed: intento aceptado por CAS |
| assistantMessageId | ObjectId → Message o null | user completed: candidata final aceptada |
| replyToMessageId | ObjectId → Message o null | assistant apunta a mensaje user del mismo turno |
| brandDNAId | ObjectId → BrandDNA | El usado para esta respuesta |
| avatarProfileId | ObjectId → AvatarProfile | Pareja coherente |
| onboardingRevision | integer | Revisión utilizada |
| completedAt | Date o null | Punto de finalización visible |
| generation | objeto o null | provider, model, promptVersion; interno para assistant |

Índices: `{ companyId: 1, conversationId: 1, createdAt: 1, _id: 1 }`; único parcial para role=user sobre `{ companyId: 1, conversationId: 1, clientRequestId: 1 }`; único parcial para role=assistant sobre `{ companyId: 1, conversationId: 1, clientRequestId: 1, attemptId: 1 }`.

Un turno tiene un único mensaje user y puede tener candidatas de intentos fallidos. Solo mostrar un assistant como final cuando su user enlazado está completed, assistantMessageId lo referencia y acceptedAttemptId coincide con su attemptId. El CAS del user impide aceptar dos candidatas. Mensajes pending/failed se presentan como estados de envío; candidatas no aceptadas permanecen internas.

## 7. CreativeMemory

| Campo | Tipo | Regla |
| --- | --- | --- |
| companyId | ObjectId → Company | Obligatorio |
| kind | preference / approved-decision / constraint | Enum finito |
| content | string | Texto explícitamente confirmado |
| createdByUserId | ObjectId → User | Confirmación del propietario |
| sourceMessageId | ObjectId → Message o null | Fuente opcional de la misma empresa |
| onboardingRevision | integer | Revisión a la que aplica |
| confirmedAt | Date | Asignada por servidor |

Índice: `{ companyId: 1, onboardingRevision: 1, createdAt: -1 }`.

No almacenar razonamiento privado del modelo. No extraer recuerdos automáticamente. Una revisión nueva excluye memorias antiguas hasta su confirmación explícita en esa revisión. No se incluye búsqueda semántica.

## Restricciones transversales

- Zod en entradas y salidas; Mongoose con required, enum e índices equivalentes en persistencia.
- Validar todas las referencias con companyId, incluso si el ObjectId existe.
- Estado ready exige una pareja existente de la misma empresa, generationId y revisión actual.
- No borrar ni mutar perfiles referenciados por conversaciones.
- No usar spread del body para escribir un modelo; construir campos permitidos explícitamente.
- Rutas provenance/visualRationale deben resolverse contra el contenido correspondiente; un string con aspecto de ruta no basta.
- No introducir borrado completo de empresas o cascadas en este MVP sin una etapa específica.
- DTO públicos excluyen hashes, cookies, bloqueos internos y credenciales. El detalle exacto se define en [API.md](API.md).
