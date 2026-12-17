# Issue #2 — estado de implementación

Rama: `feat/02-problem-details-layout-test-entities`  
Commits de implementación antes del rebase: `09b0de9`, `8868ba8`, `82ee70c`. La rama se rebasó sobre `origin/develop` (`ac68fa7`) antes del push.

## Cambios incluidos

- `GlobalExceptionHandler` convierte validación `@Valid` en Problem Details RFC 9457 con extensión `errors` por campo y respuesta genérica para errores inesperados.
- `Etiqueta` está en `tags.entity.Etiqueta` y `Test` en `tests.Test`, requerido por el import existente de #3. `Test` declara relaciones LAZY a `Etiqueta`, `Usuario` y `Pregunta`; la relación `usuario` coincide con `Usuario.tests` (`mappedBy = "usuario"`) de #1 y `Pregunta.test` de #3. La tabla se llama `test`, igual que la consulta del seed de #3.
- `MainLayoutComponent` es el padre de las rutas y propaga `isAdmin` a `NavbarComponent`. Los enlaces de administración solo se muestran con `isAdmin=true`.
- `problemDetailInterceptor` detecta `HttpErrorResponse` cuyo cuerpo es Problem Details, muestra título/detalle/errores por campo con Toast y vuelve a propagar el error.
- `app.config.ts` registra el interceptor de errores en el cliente HTTP común. Al integrar #6, su interceptor JWT debe añadirse a `withInterceptors` sin duplicar autenticación.
- El contenedor Toast permanece montado en `App`. Los cuatro bloques de rutas están dentro del layout para añadir rutas de cada responsable.

## Integración pendiente

- #1 y #3 ya están integradas en `develop` como `users.Usuario` y `questions.Pregunta`; las asociaciones usan sus paquetes, nombres de propiedad y tabla reales.
- Los `children` de la ruta del layout aún están vacíos; cada integrante añadirá sus páginas en su bloque. `isAdmin` se conecta al `AuthService` de #6 cuando esté disponible.
- Los cuatro prototipos Figma se consideran terminados según confirmación del responsable; esta rama no modifica el archivo de diseño.
- La exportación completa de IA de Daniel debe añadirse antes de la PR según `docs/claude/exportar-ia.md`; esta nota no la sustituye.

## Comprobaciones observadas

- `mvnw.cmd verify -Djava.version=21`: correcto; compila, arranca el contexto y comprueba las tres asociaciones LAZY de `Test` tras recargarlo.
- `npm run build` y `npm test -- --watch=false`: pasaron antes de incorporar los cambios recientes de `develop` (6 tests; el build avisó que 514.37 kB supera el presupuesto de 500 kB en 14.37 kB). Tras el rebase, `npm ci` no completó en este entorno y dejó `node_modules` incompleto (`rxjs` ausente); los últimos build/tests no arrancaron.
- `git diff --check`: correcto antes de preparar los commits locales finales.
- Entorno local: Java 21; `backend/pom.xml` requiere Java 25. El `verify` exitoso usó `-Djava.version=21`; `pom.xml` no se modificó.

## Contrato de Toast

El interceptor solo muestra Toast si `HttpErrorResponse.error` contiene `type`, `title`, `status` o `detail`. La forma de errores de validación que espera es `errors: { "campo": "mensaje" }` —admite también una lista de mensajes—. El error HTTP original sigue propagándose al componente consumidor.
