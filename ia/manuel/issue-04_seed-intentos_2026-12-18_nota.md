# Nota de la sesión de IA: seed de intentos de demo (#4)

- **Responsable:** Manuel (`Maanuel77`). **Herramienta:** Claude Code (Sonnet 5.5). **Fecha:** 18/12/2026.
- **Exportación original:** [`issue-04_seed-intentos_2026-12-18.md`](issue-04_seed-intentos_2026-12-18.md), 993 líneas, tal como la generó `/export`. No se ha editado. Esta nota no la sustituye.
- **La sesión no es solo de la #4.** También contiene un ajuste de la #17 (PR #40). Los rangos de abajo son líneas del archivo exportado.

## Qué parte es de cada tarea

| Líneas | Tarea | Contenido |
| --- | --- | --- |
| 6–141 | #4 | Petición, `/planificar-issue 4`, `/backend-ad-psp 4` (bloque 4 de `data.sql` y dos tests), `/verificar-funcionalidad 4` y arranque real en dev. |
| 142–278 | #4 (con efecto en #17) | Comprobación, en una copia aparte y sin tocar la rama de #17, de que el seed hace fallar 5 de los 11 tests de `AttemptEndpointIntegrationTest`. Informe de verificación de la #4. |
| 279–295 | #4 | Commit local `45cb5b1` (`data.sql` y los dos tests del seed). |
| 296–813 | **#17** | Ajuste de `AttemptEndpointIntegrationTest` en el worktree de #17 para que no dependa de que no haya intentos previos. 11/11 con y sin seed, y fallos provocados para comprobar que las pruebas siguen detectándolos. El informe final (742–813) menciona también el commit de #4. |
| 814–834 | **#17** | Verificación combinada #17 + #4, commit `f4bdbad` (solo ese test), push a `feat/17-exam-scoring-engine-take-test` y actualización del cuerpo de la PR #40. |
| 835–840 | #4 | Inicio de `/preparar-pr 4`. |
| 841–865 | **#17** | Informe del paso de #17 (`f4bdbad`, PR #40). |
| 866–942 | #4 | Comprobaciones previas y borrador de la PR de #4. |
| 943–993 | #4 | Fallo de `/export` (dos comandos pegados en una línea) y su solución. |

La exportación termina antes de subir la rama de #4 y abrir su PR. Si esa parte se exporta, irá en `issue-04_seed-intentos_2026-12-18_parte2.md`.

## Qué se hizo en la #4 (commits `45cb5b1` y los de evidencia)

- Bloque `-- 4. INTENTOS / REALIZACIONES (Manuel)` al final de `data.sql`: 8 intentos de `javier@opos.es` sobre el test de ejemplo, con 32 selecciones y 43 opciones marcadas.
- Referencias estables (email, nombre del test, fecha, enunciado, texto de la opción) e INSERT con `NOT EXISTS`.
- `AttemptsSeedDevTest` (5 tests) y `AttemptsSeedProdTest` (1 test).

## Comprobaciones reales

- `AttemptsSeedDevTest` + `AttemptsSeedProdTest`: 6/6. `mvnw verify` en la rama: 24 tests, 23 pasan y 1 error, `GlobalExceptionHandlerWebTest` (falta `JwtService`), que falla igual en `origin/develop`.
- Arranque real en dev (puerto 8089): sin errores, login de javier 200. No existe todavía un GET de intentos, así que los datos se leyeron con JDBC y JPA en los tests.
- Fallos provocados (nota alterada y `NOT EXISTS` roto): los tests de seed los detectan. `data.sql` se restauró idéntico.
- Con la rama de #17 en `f4bdbad`, `mvnw.cmd verify` en copia temporal: 58 tests, 57 pasan y 1 error (el mismo).
- No probado: PostgreSQL real (prod se comprueba con el perfil prod sobre una H2 aislada) ni la interfaz.

## Para defender

1. **Idempotencia sin ids:** por qué se buscan usuario, test, preguntas y opciones por clave natural y cada INSERT lleva `NOT EXISTS`, y qué pasaría con `MIN(id)`.
2. **D-01 en el seed:** una pregunta se acierta solo si lo marcado coincide exactamente con las correctas. El test lo recalcula desde las opciones marcadas, no se fía de los valores escritos.
3. **Orden y entornos:** el bloque 4 va después del 1 y del 3 porque necesita usuarios y preguntas. En prod no corre porque `spring.sql.init.mode=never`.
4. **Límites del seed:** fechas fijas (los gráficos de «últimos N días» se vacían con el tiempo) y `fecha_registro` de javier posterior a sus intentos.
5. **Choque con #17:** por qué conteos globales de `realizacion_test` en un test de integración se rompen en cuanto hay datos sembrados.
