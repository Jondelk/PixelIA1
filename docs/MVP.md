# Pixel — MVP 0.1

## Propósito

Probar que el conocimiento de una marca puede producir un director creativo coherente y una identidad visual propia. Cada empresa recibe un Pixel cuyo comportamiento y avatar proceden de su BrandDNA.

## Inspección de partida — etapa 0

Repositorio: `Jondelk/PixelIA1`, privado, rama `main`.

La inspección completa del árbol y del único archivo encontró un README de dos líneas: nombre del repositorio y descripción del producto. No había código, `CLAUDE.md`, `AGENTS.md`, manifests, lockfile, configuración, tests, workflows ni aplicaciones que iniciar. Esta etapa añade documentación; no hay código existente que migrar.

## Alcance

- Registro, login, logout y sesión.
- Crear y seleccionar una empresa propia.
- Onboarding textual estructurado de marca.
- Análisis de ese onboarding para generar BrandDNA validado.
- Traducción de BrandDNA a AvatarProfile validado, con razones visuales trazables.
- Render 3D mediante presets procedurales React Three Fiber/Drei.
- Chat textual contextualizado con el ADN de la empresa.
- Persistencia de conversaciones y mensajes con aislamiento por empresa.
- Modelo de CreativeMemory definido; uso básico de decisiones confirmadas, sin sistema avanzado de aprendizaje.

No se requieren carga de archivos, scraping de webs, búsqueda vectorial, imágenes generadas ni animación facial. Una URL de marca, si se recoge, es un dato de referencia; no activa navegación automática.

## Exclusiones explícitas

Generación automática avanzada de modelos 3D, video, lip-sync avanzado, voz en tiempo real, campañas automáticas completas, facturación, planes SaaS, administración compleja y analytics avanzados. Tampoco se incluyen equipos, invitaciones, permisos por rol ni microservicios.

## Recorrido completo

| Paso | Acción del usuario | Trabajo del sistema | Resultado verificable |
| --- | --- | --- | --- |
| 1 | Se registra o inicia sesión | Valida credenciales y establece sesión | Puede acceder a sus empresas; datos privados requieren sesión |
| 2 | Crea una empresa | Persiste Company con propietario autenticado | Company tiene ID propio y estado draft |
| 3 | Completa onboarding | Valida y guarda respuestas estructuradas | Se incrementa onboardingRevision y se muestran campos faltantes |
| 4 | Pide analizar | Autoriza la empresa y captura revisión/intento | Estado analyzing y bloqueo de intentos simultáneos |
| 5 | Espera análisis | AIService genera y valida BrandDNA | Identidad, personalidad, comunicación y criterio con procedencia |
| 6 | Espera traducción visual | AIService usa ese BrandDNA para AvatarProfile | Preset, colores, formas, expresión y razones visuales compatibles |
| 7 | Ve su Pixel | Activa ambos perfiles y renderiza el avatar | Estado ready; avatar 3D corresponde al perfil |
| 8 | Abre chat | Crea Conversation con referencias a los perfiles activos | Conversación exclusivamente de esa empresa |
| 9 | Envía mensaje | Construye contexto autorizado y genera respuesta | Respuesta coherente con ADN e historial, sin datos de otra empresa |
| 10 | Vuelve al producto | Recupera empresa, perfiles e historial persistidos | Continúa viendo su Pixel y sus conversaciones |

Estados de onboarding/análisis: `draft → analyzing → ready`; un fallo conduce a `failed` y permite reintentar. Editar onboarding vuelve a `draft` y exige analizar la revisión nueva. Una pareja antigua no se borra: puede estar referenciada por el historial.

Si la IA tarda, el cliente muestra progreso de la petición y permite consultar el estado persistido al reconectar. El análisis es una petición HTTP síncrona con tiempo límite; no se introduce una cola. Los detalles de concurrencia y recuperación están en [arquitectura](ARCHITECTURE.md).

## Onboarding mínimo

El formulario recoge:

- Nombre de marca, industria, país/contexto y descripción.
- Productos o servicios.
- Público objetivo, necesidades y motivaciones.
- Valores, misión o propósito y diferenciadores.
- Personalidad deseada, tono de comunicación y expresiones a evitar.
- Referencias visuales textuales, colores conocidos y restricciones.
- Objetivos creativos y ejemplos de lo que representa o contradice la marca.

Nombre, industria, descripción, oferta, público, valores y diferenciadores son obligatorios para analizar. Los demás campos pueden quedar vacíos; Pixel identifica desconocidos y no inventa historia, certificaciones, clientes ni resultados. No es necesario subir assets para cerrar este recorrido.

## Aceptación del concepto

1. Un usuario puede completar el recorrido desde registro hasta una respuesta de chat con MongoDB y un proveedor real configurados.
2. Una marca de café artesanal y una startup tecnológica producen identidades y direcciones visuales distinguibles, justificadas por los datos introducidos.
3. El avatar conserva las decisiones de su AvatarProfile tras recargar; no elige una mascota al azar.
4. BrandDNA y AvatarProfile se persisten separados, vinculados a la misma empresa y generación.
5. El chat usa ADN, historial y memorias exclusivamente autorizados para la empresa activa. Los hechos ausentes se reconocen como desconocidos.
6. Cambiar companyId, conversationId, profileId o memoryId en una petición no permite leer ni escribir recursos ajenos.
7. Una salida de IA inválida o un fallo parcial no deja Company ready con perfiles incoherentes.
8. Cambiar onboarding durante un análisis impide activar resultados de la revisión vieja.
9. Errores de sesión, validación, proveedor y WebGL tienen una respuesta recuperable en la interfaz.
10. Tests, verificaciones de TypeScript/lint y prueba de arranque se ejecutan en la etapa que incorpora las aplicaciones. Un proveedor simulado valida mecánica, pero no acredita el criterio creativo de un modelo real.

## Riesgos y límites

| Riesgo | Decisión para el MVP |
| --- | --- |
| Mezcla de empresas | Autorización por propietario, filtros companyId y tests adversarios con dos usuarios/empresas |
| IA que inventa hechos | Salidas Zod, procedencia, unknowns e inferencias separadas |
| Avatar arbitrario | Perfil derivado del ADN, decisiones explicadas y presets finitos |
| Fallo parcial o respuesta tardía | Activación atómica de una pareja, intento/revisión y expiración |
| Coste o latencia del proveedor | Límites de entrada/contexto, timeout y reintentos acotados |
| Falta de WebGL | Vista de identidad textual y mensaje de compatibilidad; no bloquear el chat |
| Marca única con presets limitados | Combinación determinista de parámetros, sin prometer geometría exclusiva ni modelos generados |
| Chat expuesto a instrucciones maliciosas | Datos delimitados, contexto limitado, sin herramientas ni acceso global a recursos |

## Decisiones y pendientes

Decisiones iniciales: npm workspaces, propietario único, API HTTP, sesión con cookie y MongoDB, proveedor detrás de AIService, avatar procedural y chat sin streaming.

Pendientes antes de integrar IA real: seleccionar proveedor/modelo, configurar credenciales y ajustar timeout/coste con una prueba real. El despliegue se decidirá después; el MVP debe funcionar primero en desarrollo local.

El desglose por etapas está en [BACKLOG.md](BACKLOG.md). La base técnica de la etapa 1 se construye por petición del usuario: web shell, API base y contratos, sin funciones de negocio. La ejecución local se documenta en [DEVELOPMENT.md](DEVELOPMENT.md) y los resultados en [VERIFICATION.md](VERIFICATION.md). Las siguientes etapas requieren una petición nueva.
