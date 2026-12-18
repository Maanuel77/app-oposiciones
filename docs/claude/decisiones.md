# Registro de decisiones del equipo

Fuente única de las decisiones tomadas por el equipo que no están en el guion. Los agentes la consultan **antes** de preguntar y proponen añadir una fila cuando el equipo responde una pregunta que afecta a varias issues o compañeros.

Formato: una fila por decisión. Si una decisión cambia, no la borres: márcala «Sustituida por D-NN».

## Decisiones vigentes

| ID | Fecha | Decisión | Origen | Issues |
| --- | --- | --- | --- | --- |
| D-01 | 15/12/2026 | Una pregunta se acierta solo si el conjunto marcado coincide exactamente con el de correctas; se suman los puntos de las acertadas y la nota se calcula sobre 10 en el servidor. | Issue #17 | #16, #17, #18, #20 |
| D-02 | 15/12/2026 | Un intento solo lo consultan su dueño o un ADMIN. | Issue #18 | #18, #19 |
| D-03 | 15/12/2026 | Dos DTO para preguntas: admin (con `esCorrecta`) y examen (sin `esCorrecta`). | Issue #13 | #13, #17 |
| D-04 | 15/12/2026 | Opciones de pregunta dinámicas con `FormArray`. | Issue #14 | #14 |
| D-05 | 15/12/2026 | Gráficos con Chart.js/ng2-charts: actividad (#8), etiquetas (#12), precisión (#16), evolución (#20). | Issues #4, #8, #12, #16, #20 | idem |
| D-06 | 15/12/2026 | DTOs como `record`; contraseñas con BCrypt; PostgreSQL en prod y H2 en dev. | Issues / README | todas |
| D-07 | 16/12/2026 | Los agentes preguntan con opción múltiple solo las decisiones reales (ver [protocolo-dudas.md](protocolo-dudas.md)). | Equipo | — |
| D-08 | 16/12/2026 | El material docente (`docs/docentes/`) no se sube al repositorio público; cada integrante lo copia en local. | Equipo | — |
| D-09 | 18/12/2026 | Al borrar una pregunta utilizada en una realización, desaparece del test activo y se conserva para el historial. Se aplica borrado lógico a las preguntas. | Equipo, decisión comunicada en sesión | #13, #17, #19 |
| D-10 | 18/12/2026 | Al editar una pregunta se archiva su versión anterior y se crea una nueva versión activa con nuevas respuestas. Las realizaciones conservan la versión anterior. | Equipo, decisión comunicada en sesión | #13, #17, #19 |
| D-12 | 17/12/2026 | Los catálogos paginados con asociaciones de colección consultan primero una página de IDs y cargan sus relaciones en una segunda consulta con `@EntityGraph`; la consulta de IDs determina total y límites. No se desactiva `fail_on_pagination_over_collection_fetch`. | Decisión del responsable en sesión de trabajo de issue #9 | #7, #9, #15, #19 |
| D-13 | 17/12/2026 | ADMIN y el creador pueden gestionar sus propios tests; la API debe validar rol o propiedad para cada operación. | Decisión del responsable en sesión de trabajo de issue #9 | #9, #11, #13 |
| D-14 | 17/12/2026 | Al seleccionar varias etiquetas en el catálogo, se muestran tests que tengan al menos una de ellas (OR). | Decisión del responsable en sesión de trabajo de issue #9 | #9 |

## Decisiones pendientes

Resuélvelas cuando toques su funcionalidad (pregunta con el protocolo); no bloquees el resto del proyecto por ellas.

| ID | Pregunta abierta | Afecta a |
| --- | --- | --- |
| P-01 | ¿Cómo se crea el primer ADMIN en prod sin semillas ni registro privilegiado? (variable de entorno al arrancar, comando manual SQL, endpoint protegido…) | #5, #7, entrega |
| P-02 | Queda pendiente decidir cómo conservar el historial al editar o borrar tests. El borrado y la edición de preguntas se resolvieron en D-09 y D-10. | #11, #13, #17, #19 |
| P-03 | Gestión de tests/preguntas: ¿la hace el creador, solo ADMIN o ambos? Resuelta por D-13. | #10, #11, #13 |
| P-04 | Tamaño de página por defecto/máximo, redondeo de nota, selecciones duplicadas en la petición, test con 0 puntos. | #9, #15, #17, #19 |
| P-05 | Estrategia para paginar con grafos de colección sin desactivar `fail_on_pagination_over_collection_fetch` (IDs + segunda consulta, proyección…). Resuelta por D-12. | #7, #9, #15, #19 |
| P-06 | El README dice «aprobada por los Code Owners» y el guion exige dos compañeros: ¿se actualiza el README? | README |
