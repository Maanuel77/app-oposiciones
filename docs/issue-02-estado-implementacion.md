# Issue #2 — estado de implementación

Rama: `feat/02-problem-details-layout-test-entities`  
Commits locales revisados: `a11f04e`, `67fde79`, `f49138d`.

## Cambios incluidos

- `GlobalExceptionHandler` convierte validación `@Valid` en Problem Details RFC 9457 con extensión `errors` por campo y respuesta genérica para errores inesperados.
- `Etiqueta` y `Test` están en sus paquetes de dominio. `Test` declara relaciones LAZY a `Etiqueta`, `Usuario` y `Pregunta`; la entidad de `Usuario` corresponde a #1 y `Pregunta.test` a #3.
- `MainLayoutComponent` es el padre de las rutas y propaga `isAdmin` a `NavbarComponent`. Los enlaces de administración solo se muestran con `isAdmin=true`.
- `problemDetailInterceptor` detecta `HttpErrorResponse` cuyo cuerpo es Problem Details, muestra título/detalle/errores por campo con Toast y vuelve a propagar el error.
- `app.config.ts` registra el interceptor de errores en el cliente HTTP común. Al integrar #6, su interceptor JWT debe añadirse a `withInterceptors` sin duplicar autenticación.
- El contenedor Toast permanece montado en `App`. Los cuatro bloques de rutas están dentro del layout para añadir rutas de cada responsable.

## Integración pendiente

- `users.entity.Usuario` y `questions.entity.Pregunta` no estaban en `develop` ni en las ramas remotas locales al verificar. Por ello, el backend no compila hasta integrar esas entidades con los paquetes y campos acordados. No se crearon stubs.
- Los `children` de la ruta del layout aún están vacíos; cada integrante añadirá sus páginas en su bloque. `isAdmin` se conecta al `AuthService` de #6 cuando esté disponible.
- Los cuatro prototipos Figma se consideran terminados según confirmación del responsable; esta rama no modifica el archivo de diseño.
- La exportación completa de IA de Daniel debe añadirse antes de la PR según `docs/claude/exportar-ia.md`; esta nota no la sustituye.

## Comprobaciones observadas

- `npm run build`: correcto; aviso del presupuesto inicial de Angular, 514.37 kB frente a 500 kB (14.37 kB por encima).
- `npm test -- --watch=false`: correcto, 6 tests.
- `git diff --check`: correcto en los commits de implementación.
- `mvnw.cmd verify -Djava.version=21`: falla durante compilación porque faltan `users.entity.Usuario` y `questions.entity.Pregunta`.
- Entorno local: Java 21; `backend/pom.xml` requiere Java 25. `pom.xml` no se modificó.

## Contrato de Toast

El interceptor solo muestra Toast si `HttpErrorResponse.error` contiene `type`, `title`, `status` o `detail`. La forma de errores de validación que espera es `errors: { "campo": "mensaje" }` —admite también una lista de mensajes—. El error HTTP original sigue propagándose al componente consumidor.
