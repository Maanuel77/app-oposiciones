# Issue #19 — historial paginado: estado de la implementación

Estado al 21/12/2026, rama `feat/19-attempts-paginated-history-filters`, actualizada por fast-forward a `origin/develop` `d7f21ad` (incluye la PR #46 de la #18: `GET /api/attempts/{id}` y la ruta `attempts/:id`).

## Qué trae la rama

| Capa | Archivos |
| --- | --- |
| API (nuevos) | `attempts/AttemptHistoryController` (`GET /api/attempts/me`), `attempts/AdminAttemptHistoryController` (`GET /api/admin/attempts`, ADMIN), `AttemptHistoryService`, `AttemptHistoryRepository`, `AttemptHistoryFilter`, `dto/AttemptHistoryDto`, `dto/AttemptHistoryAdminDto` |
| Web (nuevos) | `features/attempts/pages/attempt-history-page.component.*`, `services/attempt-history.service.ts`, `models/attempt-history.model.ts`, `validators/history-filters.validator.ts` |
| Integración (modificados, +32 líneas, 0 borradas) | `app.routes.ts` (rutas `attempts` y `admin/attempts`), `core/layout/navbar.component.ts` (enlace «Historial» solo ADMIN) y su spec |
| Pruebas | `AttemptHistoryEndpointIntegrationTest` (20), specs del componente (32), del servicio (6), del validador (6), de las rutas (4) y del navbar (+1); `testing/attempt-history.fixtures.ts` es solo para pruebas |

No se han tocado `RealizacionTestRepository`, `AttemptController`, `AttemptService`, la pantalla de corrección ni las estadísticas.

## Integración hecha

- **Rutas** (hijas del layout con `authGuard`, bloque «Manuel»): `attempts` (`data.scope = 'me'`) y `admin/attempts` (`roleGuard`, `roles: ['ADMIN']`, `scope = 'admin'`). `attempts/:id` sigue registrada una sola vez; hay una prueba que lo comprueba.
- **Navbar:** «Mis intentos» ya apuntaba a `/attempts` y se reutiliza. Se añade solo «Historial» → `/admin/attempts`, visible únicamente para ADMIN. El navbar es de Daniel: ver la sección «Para revisar por Dani».
- **API:** `GET /api/attempts/me` convive con `GET /api/attempts/{id}` (la ruta literal gana; lo cubren las pruebas de integración y el navegador).

## Verificación (21/12/2026, sin commit)

| Control | Resultado |
| --- | --- |
| Backend `mvnw verify` | **99 de 100 tests pasan.** El único error es `GlobalExceptionHandlerWebTest`: falla igual en `origin/develop` limpio (el `@WebMvcTest` aislado no encuentra `JwtService` para `JwtAuthenticationFilter`). No pertenece a esta rama y no se ha modificado. (Antes de actualizar con la #18: 86 de 87.) |
| `AttemptHistoryEndpointIntegrationTest` | 20 de 20: JWT real, H2 con `data.sql`, SecurityConfig, conteo de sentencias SQL (4 en `/me`, 3 en admin), paginación con 3 etiquetas por test |
| Frontend `npm test -- --watch=false` | **119 de 119** |
| Frontend `npm run build` (prod) y `--configuration development` | Compilan; avisos de presupuesto en archivos ajenos |
| **Navegador real (Chrome) + backend real** | **27 de 27 comprobaciones** (detalle abajo) |

### Prueba en navegador (Chrome, `ng serve` + backend dev con H2)

Cómo se hizo: Chrome controlado con `playwright-core` (instalado fuera del repo; el guion no forma parte de la PR). El `environment.ts` de desarrollo apunta a `localhost:8080`, que estaba ocupado por otro proceso ajeno, así que el navegador redirigía las llamadas de `:8080` al backend de la rama en `:8089`; nada llegó al proceso del 8080. Datos: 8 intentos sembrados de `javier@opos.es` más 5 creados por la API real (`POST /api/tests/1/attempts`) en cada ejecución, para tener dos páginas. Cada comprobación de filtros compara la UI con la API usando exactamente los parámetros que envió el navegador.

| Rol | Comprobación | Resultado |
| --- | --- | --- |
| USER | Login → navbar con «Mis intentos» y sin «Historial» | PASA |
| USER | «Mis intentos» abre `/attempts`: 10 filas, rango y total = API, sin columna Alumno | PASA |
| USER | Página 2: filas restantes, idénticas a la API (sin duplicados ni omisiones) | PASA |
| USER | Filtros nota mínima, nota máxima, test y rango de fechas: UI = API; el navegador envía todos los acumulados | PASA |
| USER | Validación cruzada (desde > hasta; mínima > máxima): muestra el error y **no** llama a la API | PASA |
| USER | «Limpiar» restaura el historial completo | PASA |
| USER | «Ver corrección» abre `/attempts/:id` con la corrección; «atrás» vuelve al historial | PASA |
| USER | URL directa `/admin/attempts` redirige a `/tests`; `GET /api/admin/attempts` → 403 | PASA |
| Sin sesión | `/attempts` redirige al login; `GET /api/admin/attempts` → 401 | PASA |
| ADMIN | Navbar con «Mis intentos» e «Historial»; «Historial» abre `/admin/attempts` | PASA |
| ADMIN | Columna Alumno (nombre y email); total = API global | PASA |
| ADMIN | «Ver corrección» de un intento de otro alumno abre la corrección (D-02) | PASA |
| ADMIN | «Mis intentos» es su historial propio (sin columna Alumno) | PASA |
| Ambos | Errores de consola del navegador | Ninguno |

La primera ejecución dio 25 de 27: dos fallos del guion (comparaba el total de la UI, que acumula filtros, con una consulta a la API que solo llevaba el filtro nuevo). Se corrigió el guion, no la aplicación, y se repitió el escenario completo.

### Qué NO cubre la prueba de navegador

- Solo Chrome, escritorio (1360 px); sin móvil, sin otros navegadores y sin revisión manual de teclado ni lectores de pantalla.
- Contra el servidor de desarrollo y H2 en memoria, con la API redirigida; no es un entorno de producción ni la URL real de `environment.prod.ts`.
- Estados de error de red y de servidor (500) y el estado vacío del USER solo están cubiertos por pruebas de componente, no provocados en el navegador (el vacío sí se vio como ADMIN en «Mis intentos»).
- **Visual:** con «Historial», el navbar ADMIN a 1360 px pasa a dos líneas (las 8 opciones ya no caben). No rompe nada; lo revisa Daniel (ver su sección).

## Para revisar por Dani (navbar, `core/layout/navbar.component.ts`)

Es un archivo de Daniel y se ha tocado lo mínimo, con autorización del responsable de la #19:

- **Qué cambia:** una línea dentro del bloque `@if (isAdmin())`, después de «Usuarios»: `<a routerLink="/admin/attempts" routerLinkActive="active">Historial</a>`, y una prueba en `navbar.component.spec.ts` (ADMIN ve «Historial»; USER no; «Mis intentos» sigue apuntando a `/attempts`). «Mis intentos» no se ha modificado.
- **Qué hay que revisar:** con «Historial», la barra de ADMIN tiene 8 opciones y a 1360 px de ancho pasa a **dos líneas** (comprobado en Chrome). No rompe la navegación (`flex-wrap`), pero visualmente no es lo ideal.
- **Qué no se ha hecho:** no se ha rediseñado ni acortado ninguna etiqueta ni se ha reorganizado el menú. Si prefiere otra solución (acortar etiquetas, agrupar las opciones de administración, otro orden), es decisión suya y se puede cambiar sin afectar a la #19, cuyo único requisito es que exista un enlace ADMIN a `/admin/attempts`.

## Pendiente

1. **Botón «Ver historial»** de la pantalla de corrección (Figma 08) → `/attempts`: es un archivo de la #18; no se ha tocado.
2. **Unificar repositorios** (opcional): mover los dos métodos de `AttemptHistoryRepository` a `RealizacionTestRepository` si el equipo prefiere lo que dice la issue al pie de la letra; archivo compartido con la #18, requiere acuerdo.
3. **Registrar decisiones** en `docs/claude/decisiones.md` (tabla siguiente) y comentar el contrato en la issue (texto siguiente). Nada de eso está publicado.
4. **Defecto preexistente** `GlobalExceptionHandlerWebTest` (en `develop`): fuera de esta PR.

## Decisiones de la sesión (proponer registrarlas en `docs/claude/decisiones.md`)

| Decisión | Origen |
| --- | --- |
| `notaMaxima` se implementa también en el backend (la issue solo listaba nota mínima) y se envía siempre que tenga valor: no se admite un filtro que el servidor ignore. | Responsable, en esta sesión |
| El desplegable de tests reutiliza `GET /api/tests` (tamaño 100, solo tests activos). Un test desactivado con intentos antiguos aparece en la tabla pero no como opción del filtro. | Responsable, en esta sesión |
| Rutas: `attempts` (historial propio, todos los roles) y `admin/attempts` (global, solo ADMIN); enlace «Historial» solo ADMIN, «Mis intentos» reutilizado. | Responsable, en esta sesión |
| `fechaDesde`/`fechaHasta`: días naturales `yyyy-MM-dd`, ambos incluidos, interpretados en `Europe/Madrid`. | Decisión menor |
| Orden fijo: más reciente primero (el cliente no elige columna). Tamaño por defecto 10 y máximo 100 (`app.pagination.*`, como el catálogo). | Decisión menor, patrón de D-12 |
| Respuesta con `PagedModel` (`{content, page}`), igual que catálogo y banco; no `Page` crudo. | Decisión menor |
| Filtros incoherentes (`desde > hasta`, `min > max`, nota fuera de 0–10) → 400 Problem Details; no se corrigen en silencio. | Decisión menor |
| `GET /api/admin/attempts` admite además `usuarioId` opcional (la UI aún no lo usa). | Decisión menor |

## Para comentar en la issue #19 (no publicado)

> Contrato implementado: `GET /api/attempts/me` → `PagedModel<AttemptHistoryDto>` y `GET /api/admin/attempts` (ADMIN) → `PagedModel<AttemptHistoryAdminDto>`. Parámetros opcionales: `testId`, `fechaDesde`, `fechaHasta` (yyyy-MM-dd, incluidos, Europe/Madrid), `notaMinima`, `notaMaxima` (0–10, incluidas), `page`, `size` (máx. 100); el admin añade `usuarioId`. Orden fijo por fecha descendente. Se amplía lo escrito en la issue con `notaMaxima`. La consulta se hace en dos pasos (página de IDs + carga con `@EntityGraph`, D-12) en un repositorio propio, `AttemptHistoryRepository`, para no editar `RealizacionTestRepository`.

## Diferencias con el Figma 08 sin implementar (falta fuente o contrato)

- Badge «Aprobado / Suspenso» con «mínimo 5»: la nota de corte no consta como requisito docente ni decisión del equipo.
- Buscador de alumno en la vista ADMIN: el contrato no lo tiene (hoy solo `usuarioId` numérico); añadirlo sería un filtro sin soporte.
- Filtro de nota como control deslizante: se usan dos campos numéricos con el validador cruzado que pide la issue.
- Rango de fechas en un solo selector: se usan dos campos de fecha (`Desde` / `Hasta`).
