# Compara las PR de las issues \#5 y \#13

> ayer hice la issue #13 y deje cosas sin terminar a la espera de implementar la seguridad, mi compañero ha solicitado una pr con parte de la seguridad, comprueba la pr de la issue #5 y contrastala con la pr de la issue #13 a ver que falta

<details><summary>2 previous messages</summary>

> Voy a revisar las dos PR y el contexto de las issues para comparar qué cubre la seguridad de la #5 y qué dejó pendiente la implementación de la #13. También comprobaré el estado local sin tocar código.
>
> He localizado las PR abiertas: #33 para la issue #5 y #32 para la #13. La propia #32 deja explícito que la protección por roles quedó aplazada; ahora estoy revisando los diffs para identificar qué encaja automáticamente al integrar la seguridad y qué requiere cambios adicionales en preguntas.
</details>

## Comparación

La [PR #33 de la issue #5](https://github.com/Maanuel77/app-oposiciones/pull/33) aporta la base JWT y la autenticación stateless: filtro JWT, registro/login, roles `USER` y `ADMIN`, y respuestas `ProblemDetail` para errores de seguridad (`401`/`403`). También define estas reglas generales:

- `/api/auth/**` es público.
- `/api/admin/**` requiere `ADMIN`.
- El resto de `/api/**` acepta `USER` o `ADMIN`.

La [PR #32 de la issue #13](https://github.com/Maanuel77/app-oposiciones/pull/32) deja el CRUD de preguntas sin autorización, como se acordó para integrarla más adelante. Al combinar ambas PR, **las rutas de preguntas quedarían accesibles a cualquier usuario autenticado**: todas empiezan por `/api/`, ninguna empieza por `/api/admin/`.

## Qué falta en la #13 al integrar la seguridad

1. **Restringir la ruta admin.**  
   `GET /api/tests/{testId}/questions/admin` devuelve DTOs con `esCorrecta`, pero su ruta no coincide con `/api/admin/**`. Tal como está la #33, un `USER` autenticado podría obtener las respuestas correctas.

2. **Comprobar la propiedad en cada operación.**  
   La configuración de la #33 distingue roles, pero no verifica quién creó el test. Falta limitar a `ADMIN` el acceso global y comprobar que un `USER` solo pueda listar, crear, editar o borrar preguntas de sus propios tests. La misma comprobación debe aplicarse a la ruta `/exam`, según la decisión de acceso A registrada en la conversación de la #13.

3. **Añadir pruebas de permisos con Spring Security integrado.**  
   Hay que cubrir petición sin token, `USER` en su test y en uno ajeno, `USER` intentando acceder a `/admin`, y `ADMIN` accediendo a cualquier test. La #33 aún deja pendiente probar un token inválido; conviene incluir ese caso en la verificación conjunta.

4. **Completar los errores de dominio de la #13.**  
   Su PR marca pendiente el mapeo de `QuestionNotFoundException` e `InvalidQuestionConfigurationException` a `ProblemDetail`; ahora usa `ResponseStatusException`. La #33 ya da formato Problem Details a los fallos de autenticación/autorización, pero eso no completa los errores propios de preguntas.

El filtrado del DTO de examen sí está planteado correctamente en la #32: `AnswerExamDto` no incluye `esCorrecta`. Eso evita exponer la solución en esa respuesta, pero **no protege la ruta admin ni sustituye los controles de permisos**.

La #32 también indica que el frontend queda fuera de esta PR por decisión del equipo y que falta la exportación completa de IA. La #33, por su parte, informa de un fallo en `GlobalExceptionHandlerWebTest` y deja pendiente la prueba con token inválido; son asuntos de esa PR, aunque pueden afectar a la verificación conjunta.

No he cambiado archivos ni publicado comentarios. El árbol local tiene cambios ajenos a esta comparación (un PDF borrado y `frontend/.vscode/` sin seguimiento), que he dejado intactos.

> ya he mergeado las pr a develop, hazme un analisis de lo que esta hecho, que hay que modificar para que cuadre y que esta mal

<details><summary>1 previous message</summary>

> Voy a contrastar el `develop` ya actualizado con los contratos de las issues #5 y #13 y revisar el código integrado en las rutas de seguridad y preguntas. Mantendré intactos los cambios locales que ya estaban en tu rama.
</details>

He revisado el código integrado en `develop` (`0ef238d`, merges de #33 y #32). El análisis es estático: no ejecuté pruebas ni modifiqué archivos. Tu copia local sigue en `feat/14-angular-question-builder-formarray` y conserva el PDF borrado y `frontend/.vscode/` sin seguimiento.

## Qué ya está hecho

- **Autenticación básica:** registro y login con DTOs `record`, validación de entrada, contraseña BCrypt y rol `USER` asignado por el servidor. La respuesta no incluye el hash.
- **JWT stateless:** el servidor firma tokens con expiración e issuer; el filtro valida la firma y recupera el usuario y sus roles.
- **Seguridad general:** las rutas de auth son públicas, `/api/admin/**` exige `ADMIN` y el resto de `/api/**` exige un usuario autenticado. La cadena devuelve `ProblemDetail` para `401` y `403`.
- **CRUD de preguntas:** hay DTOs separados para examen y administración, validación de campos y respuestas, carga con `@EntityGraph` y asociaciones `LAZY`. El DTO de examen no incluye `esCorrecta`.
- **Errores y validación:** registro y login tienen errores específicos; la validación del request genera Problem Details con errores de campos.

Referencias: [SecurityConfig.java](/C:/Users/blazquez.samig25_tri/Desktop/app-oposiciones/backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/SecurityConfig.java:55), [QuestionController.java](/C:/Users/blazquez.samig25_tri/Desktop/app-oposiciones/backend/src/main/java/com/salesianostriana/dam/app_oposiciones/controller/QuestionController.java:16), [QuestionService.java](/C:/Users/blazquez.samig25_tri/Desktop/app-oposiciones/backend/src/main/java/com/salesianostriana/dam/app_oposiciones/service/QuestionService.java:25).

## Qué está mal o incompleto

### 1. Las preguntas no tienen los permisos acordados — prioridad alta

La regla `/api/**` solo distingue autenticado de no autenticado. Por tanto, cualquier `USER` puede llamar a todas las rutas de preguntas:

- `/questions/admin` devuelve `QuestionAdminDto`, que **sí incluye `esCorrecta`**.
- Puede crear preguntas en cualquier test, y editar o borrar preguntas de cualquier usuario.
- La ruta `/exam` tampoco comprueba que el test pertenezca al usuario.

Esto contradice la política acordada para la #13: `ADMIN` tiene acceso global; `USER` solo a sus tests. La configuración actual no aplica esa propiedad.

**Para cuadrarlo:** proteger explícitamente el listado admin para `ADMIN` y añadir comprobaciones de propietario en el servicio para listar modo examen y crear, editar y borrar. No basta con proteger solo el controlador: la comprobación tiene que relacionar la pregunta con su test y el test con el usuario autenticado.

### 2. Un usuario desactivado puede seguir usando su JWT — prioridad alta

`CustomUserDetailsService` marca la cuenta como desactivada, pero `JwtAuthenticationFilter` crea una autenticación sin comprobar `userDetails.isEnabled()`. Un token emitido antes de desactivar la cuenta podría seguir dando acceso hasta expirar. Si el usuario ya no existe, la carga puede lanzar una excepción desde el filtro y producir un error interno en vez de un `401` limpio.

**Para cuadrarlo:** el filtro debe rechazar cuentas desactivadas y manejar el caso de usuario inexistente como token no válido.

### 3. La ruta de OpenAPI configurada no coincide con la ruta pública

La configuración Springdoc cambia la documentación a `/api-docs`, pero Seguridad solo deja pública `/v3/api-docs/**`. Por tanto, es probable que Swagger UI cargue y que la petición a su documento OpenAPI reciba `401` en desarrollo.

**Para cuadrarlo:** permitir `/api-docs/**` (o alinear ambas configuraciones). Referencias: [SecurityConfig.java](/C:/Users/blazquez.samig25_tri/Desktop/app-oposiciones/backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/SecurityConfig.java:55) y [application.yml](/C:/Users/blazquez.samig25_tri/Desktop/app-oposiciones/backend/src/main/resources/application.yml:67).

### 4. Los errores propios de preguntas siguen pendientes

`QuestionService` usa `ResponseStatusException` para preguntas y tests inexistentes. La PR marcó pendiente el contrato específico de `ProblemDetail` para `QuestionNotFoundException` e `InvalidQuestionConfigurationException`; los handlers de auth no lo cubren.

**Para cuadrarlo:** implementar el mapeo acordado de errores de dominio y verificar el JSON/status de 404 y 400. La validación estándar del request ya tiene tratamiento propio.

### 5. El borrado no contempla intentos históricos

`DELETE` elimina preguntas y las respuestas asociadas mediante `orphanRemoval`. La entidad `RespuestaSeleccionada` referencia respuestas de preguntas; si hay intentos guardados, el borrado puede fallar por clave foránea o eliminar información necesaria para el historial. La decisión de conservación histórica sigue abierta en P-02.

**Para cuadrarlo:** resolver P-02 antes de permitir borrar preguntas que ya se hayan usado en intentos. No afirmo que el fallo ocurra en todos los casos sin ejecutar la operación contra datos relacionados; el riesgo se deduce de las relaciones actuales.

## Orden recomendado

1. Cerrar primero los huecos de permisos y de cuentas desactivadas.
2. Añadir comprobaciones de acceso para `ADMIN`, propietario y usuario ajeno en todas las rutas de preguntas.
3. Resolver P-02 para el borrado con intentos existentes.
4. Completar Problem Details de preguntas y corregir el matcher de `/api-docs`.
5. Verificar los casos anteriores con peticiones HTTP y revisar el flujo integrado de auth.

La mayor discrepancia ahora mismo es que **la seguridad general ya está conectada, pero no protege la propiedad de las preguntas**. En particular, el endpoint llamado `admin` puede exponer las respuestas correctas a cualquier usuario con sesión.

> vamos por orden, he creado una rama llamada fix/13-question-crud-custom, en ella he modificado el formato de algunas clases para mayor facilidad de lectura.
> comprueba el repo y implementa las cosas que falten relacionadas con la issue #13 y #3. si en la issue pide algo de frontend pasa de ello.

<details><summary>4 previous messages</summary>

> Revisaré la rama y los criterios de backend de ambas issues para completar el CRUD, la validación y los errores de dominio. Dejaré fuera el frontend; no puedo realizar cambios de seguridad o autorización.
>
> <details><summary>Ran a command</summary>
>
> - Ran `$lines = Get-Content backend/src/main/resources/data.sql; $start = [Array]::FindIndex($lines, [Predicate[string]]{param($s) $s -match '^-- 3\. PREGUNTAS Y RESPUESTAS \(Miguel'}); $end = [Array]::FindIndex($lines, [Predicate[string]]{param($s) $s -match '^-- 4\. INTENTOS / REALIZACIONES \(Manuel'}); if ($start -ge 0) { $lines[$start..($end-1)] }; Get-Content backend/src/test/java/com/salesianostriana/dam/app_oposiciones/questions/QuestionsSeedDevTest.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/dto/SaveAnswerRequestDto.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/validation/AtLeastOneCorrectAnswer.java`
>
> </details>
>
> El bloque de semillas de la #3 ya contiene preguntas únicas y múltiples, con puntuaciones distintas. En la #13 faltan los errores de dominio y hay un caso de puntuación nula que la validación actual acepta. Voy a completar esos puntos sin sobrescribir tu formato ni modificar el handler compartido.
>
> <details><summary>Created 4 files, edited 3 files</summary>
>
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/dto/SaveQuestionRequestDto.java` (+3 -2)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/error/InvalidQuestionConfigurationException.java` (+7 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/error/QuestionExceptionHandler.java` (+27 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/error/QuestionNotFoundException.java` (+7 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/error/TestNotFoundException.java` (+7 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/validation/AtLeastOneCorrectAnswerValidator.java` (+3 -1)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/service/QuestionService.java` (+29 -7)
>
> </details>
</details>

He trabajado en `fix/13-question-crud-custom`, conservando tus cambios de formato.

**Implementado para la #13:**

- `QuestionNotFoundException` → 404.
- `InvalidQuestionConfigurationException` → 400.
- `ProblemDetail` específico para preguntas.
- 404 cuando el test solicitado no existe.
- Validación de puntuaciones y respuestas nulas.
- Persistencia de identificadores de respuestas antes de devolver el DTO.

**Issue #3:** el bloque de `data.sql` ya contiene preguntas de respuesta única y múltiple con distintas puntuaciones. No necesitaba cambios.

**Pendiente:**

- Autorización por roles y propietario.
- Decisión P-02 sobre modificar o borrar preguntas con intentos históricos.
- Verificación funcional del backend.

No he ejecutado pruebas ni modificado el frontend. `git diff --check` no detectó errores de formato. No he hecho commits ni push.

> hemos decidido que al borrar una pregunta realizada en un test, la pregunta se borre pero permanezca en el historico de los tests

<details><summary>3 previous messages</summary>

> Voy a incorporar la decisión de conservar las preguntas usadas en el historial y revisar cómo se relacionan los intentos con preguntas y respuestas antes de modificar el borrado.
>
> <details><summary>Edited 5 files, ran 2 commands</summary>
>
> - Ran `git status --short --branch; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/attempts/RespuestaSeleccionada.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/attempts/RealizacionTest.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Pregunta.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Respuesta.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/service/QuestionService.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/repository/PreguntaRepository.java; rg -n "Pregunta|preguntas|RespuestaSeleccionada" backend/src/main/java/com/salesianostriana/dam/app_oposiciones --glob "*.java"`
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Pregunta.java` (+12 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/repository/PreguntaRepository.java` (+4 -2)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/service/QuestionService.java` (+6 -6)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/tests/Test.java` (+2 -0)
> - Ran `rg -n -i 'insert into pregunta|insert into respuesta|findWithRespuestasById|findByTestIdOrderById|archivada|P-02|D-08' backend/src/main/resources/data.sql backend/src/main/java docs/claude/decisiones.md; git diff --check`
> - Wrote `./docs/claude/decisiones.md` (+2 -1)
>
> </details>
>
> El borrado ya archiva la pregunta y la excluye de las consultas del test activo. He registrado la decisión en el documento del equipo. Comprobaré que el backend compila y revisaré los cambios finales.
</details>

Implementado el borrado lógico en la rama `fix/13-question-crud-custom`.

- La pregunta desaparece del test activo.
- Sus respuestas permanecen en la base de datos para consultar intentos anteriores.
- Las preguntas archivadas ya no aparecen en los listados ni pueden editarse mediante el CRUD.
- Registré la decisión como D-09 en [decisiones.md](docs/claude/decisiones.md).

`git diff --check` pasó. La compilación quedó bloqueada porque Java no respondió, incluso con `java -version`.

**Pendiente:** decidir qué ocurre al editar preguntas ya utilizadas. Esa operación todavía reemplaza sus respuestas y puede afectar al historial.

> al editar preguntas, se modifican en test activos y se mantiene la antigua en el historial

<details><summary>2 previous messages</summary>

> Voy a aplicar la nueva decisión conservando cada versión anterior de la pregunta y sus respuestas. Revisaré también cómo devuelve el `PUT` el identificador de la versión activa.
>
> <details><summary>Edited 3 files, ran a command</summary>
>
> - Ran `git status --short --branch; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/service/QuestionService.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/repository/PreguntaRepository.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Pregunta.java; Get-Content docs/claude/decisiones.md`
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/repository/PreguntaRepository.java` (+3 -3)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/service/QuestionService.java` (+6 -5)
> - Wrote `./docs/claude/decisiones.md` (+2 -1)
>
> </details>
</details>

Implementado el versionado de preguntas.

- Al editar, la versión anterior queda archivada con sus respuestas.
- Se crea una nueva versión activa con los datos editados.
- Los intentos anteriores conservan la referencia original.
- El `PUT` devuelve el **nuevo ID**, que deberá utilizar el cliente en futuras ediciones.

Registré la decisión como D-10. `git diff --check` pasó. La compilación sigue pendiente porque Java no respondió en la comprobación anterior.
