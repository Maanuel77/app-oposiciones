<!--
Exportación literal de la sesión real de Codex para la issue #5 (feat/05-spring-security-jwt-auth).
Archivo único conservado en el repositorio: ia/javier/issue-05-spring-security-jwt_2026-12-17.md.
No se ha reescrito ni eliminado ningún turno del usuario ni ninguna respuesta de Codex.
Redacción aplicada: la URL JDBC de la H2 temporal en memoria (issue5check) se ha sustituido
por "[OCULTO: url jdbc]" (sin credenciales).
No aparecen tokens JWT reales, contraseñas ni claves privadas en la conversación.
Limitación propia de la exportación de Codex: los mensajes intermedios y la salida completa
de los comandos aparecen resumidos/plegados dentro de bloques <details><summary>.
-->

# Verificar issue #5 de JWT

> Retoma únicamente la issue #5 de app-oposiciones en mi rama feat/05-spring-security-jwt-auth. Lee AGENTS.md, backend/pom.xml, los application*.yml, el paquete auth/ y las reglas de backend-ad-psp y checklist.md.
>
> No rehagas mis archivos // [PROPIA] ni modifiques common/error/GlobalExceptionHandler.java ni data.sql ajeno. Contrasta lo que ya está hecho con la issue #5:
> 1. Comprueba si SecurityConfig.java devuelve Problem Details (application/problem+json) para 401 y 403 mediante AuthenticationEntryPoint y AccessDeniedHandler; si falta, añádelo únicamente ahí.
> 2. Con el Maven Wrapper desde backend/, ejecuta verify y comprueba en H2 aislada los casos de register (201 rol USER sin passwordHash aunque se envíe rol ADMIN, 400 validación, 409 duplicado), login (200 con JWT, 401 erróneo), ruta protegida (401) y /api/admin/** con USER (403).
> 3. Dime qué casillas se pueden marcar con evidencia, qué pruebas pasaron, el contrato JSON para Angular y 3-5 puntos para defender el código.
>
> No hagas commit, push ni abras ninguna PR.

<details><summary>6 previous messages</summary>

> Voy a contrastar la issue y el estado de tu rama con las reglas locales antes de tocar nada; limitaré cualquier cambio a `SecurityConfig.java`. Después ejecutaré el wrapper y comprobaré los flujos en H2 aislada si el entorno y la configuración lo permiten.
>
> La rama es la solicitada y el árbol aparece limpio. La configuración común ya habilita Problem Details para MVC; ahora revisaré el contrato de la issue, la skill/checklist y los archivos de `auth/` para separar lo ya cubierto de lo que falta en la cadena de filtros de Spring Security.
>
> No existe `backend/checklist.md`; el checklist referido por las reglas está junto a la skill de revisión, y la descripción local de #5 está en `docs/claude/backlog.json` (fotografía, no sustituto de la issue actual). La configuración aún no declara los handlers de seguridad: voy a añadirlos solo en `SecurityConfig.java`, devolviendo `ProblemDetail` con `application/problem+json`. Luego intentaré la verificación HTTP con un datasource H2 temporal independiente, desactivando `data.sql` para no tocar datos ajenos.
>
> <details><summary>Edited a file, ran a command</summary>
>
> - Ran `Get-Content .claude/skills/revisar-pr/checklist.md; Get-Content docs/claude/backlog.json | Select-Object -Skip 78 -First 24; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/JwtService.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/CustomUserDetailsService.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/users/Usuario.java; Get-Content backend/src/main/java/com/salesianostriana/dam/app_oposiciones/users/Rol.java`
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/SecurityConfig.java` (+20 -1)
>
> </details>
>
> El primer intento de `verify` sigue ejecutándose sin haber producido salida todavía (posible descarga o arranque del wrapper). También he visto que la implementación depende de `JwtService`; confirmaré si existe en el árbol completo al terminar este proceso, porque su ausencia impediría tanto compilar como verificar el flujo de login.
>
> El wrapper no ha llegado a Maven: tras esperar 60 segundos sin salida lo detuve; el proyecto solicita descargar Maven 3.10.2 desde Maven Central, lo que queda bloqueado en este entorno. Además, el paquete `auth/` no contiene `JwtService.java` aunque `AuthService` y el filtro lo referencian; respetando tu límite de no rehacer archivos ni ampliar cambios fuera de `SecurityConfig.java`, no completaré esa pieza ni simularé resultados de login. Comprobaré el estado final y dejaré claramente qué evidencia sí existe y qué queda pendiente.

</details>

He retomado la rama `feat/05-spring-security-jwt-auth`. El único archivo modificado es [SecurityConfig.java](/C:/Users/Javi/Trabajo/app-oposiciones/backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/SecurityConfig.java:1): ahora configura `AuthenticationEntryPoint` y `AccessDeniedHandler` que responden con estado 401/403 y tipo `application/problem+json`. El árbol estaba limpio al empezar; no hice commit ni push.

**Comprobaciones y casillas**

No pude marcar ninguna casilla como verificada por ejecución: `.\mvnw.cmd -B verify` quedó sin salida durante 60 segundos y lo detuve. El wrapper necesita descargar Maven 3.10.2 de Maven Central, inaccesible en este entorno. Tampoco pude probar los endpoints sobre H2 aislada.

La lectura del código permite contrastar parte del checklist de #5, pero no sustituye pruebas HTTP:

- `register` responde 201; el servicio fuerza `Rol.USER` y la respuesta usa un DTO que no contiene `passwordHash`.
- Los DTO de registro y login tienen Bean Validation; el servicio comprueba duplicados y traduce credenciales incorrectas a excepciones con 409 y 401.
- La autorización exige roles para `/api/**` y ADMIN para `/api/admin/**`; la configuración de handlers cubre ahora 401/403 como Problem Details.
- **Pendiente crítico:** `AuthService` y `JwtAuthenticationFilter` hacen referencia a `JwtService`, pero no hay una clase `JwtService` en `auth/`. Por eso no puedo verificar emisión de JWT ni afirmar que el backend compile. No la añadí porque pediste limitar la corrección a `SecurityConfig.java`.

El checklist no está en `backend/checklist.md`; consulté el checklist disponible en `.claude/skills/revisar-pr/checklist.md`. La issue no fue accesible mediante la herramienta de consulta en esta sesión; contrasté su copia local en `docs/claude/backlog.json`, que es una fotografía y puede estar desactualizada.

**Contrato JSON para Angular**

Éstos son los DTO observados en el código; el flujo no quedó validado en ejecución.

Registro y login devuelven un cuerpo con esta forma:

```json
{
  "token": "<JWT>",
  "usuario": {
    "id": 1,
    "nombre": "Ana",
    "email": "ana@example.com",
    "rol": "USER",
    "activo": true,
    "fechaRegistro": "2026-12-17T10:00:00"
  }
}
```

Los errores de seguridad usan el formato Problem Details, con `Content-Type: application/problem+json`, `status`, `detail` y `title` según la configuración/respuesta de Spring. Registro inválido debe ser 400, duplicado 409 y login erróneo 401 según los handlers y validaciones existentes; esos estados siguen pendientes de prueba HTTP.

**Puntos para defender el código**

- `SessionCreationPolicy.STATELESS` evita mantener sesión de servidor; cada petición autenticada debe traer su JWT.
- El filtro JWT crea la autenticación y sus autoridades para la petición; la cadena aplica después las reglas de acceso por ruta y rol.
- `hasRole("ADMIN")` se integra con `UserDetailsService`, que expone `ADMIN` como autoridad `ROLE_ADMIN`.
- El registro asigna `USER` en el servicio y el DTO de entrada no acepta un rol.
- 401 representa falta de autenticación; 403, una identidad autenticada sin permisos suficientes. Ambos pasan por handlers de Spring Security.

> hay errores que me dan

Veo una causa probable en el código: `AuthService` y `JwtAuthenticationFilter` usan `JwtService`, pero esa clase no aparece en `auth/`. Eso puede provocar errores de compilación.

Pásame el mensaje completo del error y el comando que ejecutaste. Si viene de `mvnw verify`, incluye desde la primera línea que diga `[ERROR]`; así distingo ese problema de cualquier error nuevo relacionado con `SecurityConfig.java`.

> averigualo

<details><summary>5 previous messages</summary>

> Voy a reproducirlo en la rama actual y revisar el registro completo del build para localizar el primer error concreto. También comprobaré si el fallo viene del código o de que Maven no puede arrancar/descargar dependencias.
>
> He localizado por qué antes parecía quedarse bloqueado: el comando estaba arrancando con el Java 8 que aparece primero en el `PATH`, aunque el proyecto requiere Java 25. Forzando el JDK 25, Maven sí arranca y revela un error distinto: no puede abrir un lock del repositorio local en `C:\Users\Javi\.m2`. Voy a repetir el `verify` con acceso al repositorio Maven local para obtener los errores reales del código.
>
> <details><summary>Ran a command</summary>
>
> - Ran `$env:JAVA_HOME = 'C:\Program Files\Java\jdk-25.0.5.1'; $env:PATH = "$env:JAVA_HOME\bin;$env:PATH"; .\mvnw.cmd -B verify`
>
> </details>
>
> El `verify` ya dio el diagnóstico: cuatro errores por falta de `JwtService` y tres por mi import de `ObjectMapper`, que no corresponde a Jackson 3 de Spring Boot 4.2 (el POM lo confirma). Corregiré ese import en `SecurityConfig.java` y repetiré `verify`; los errores restantes indicarán exactamente si el bloqueo principal es la clase JWT ausente.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/SecurityConfig.java` (+1 -1)
>
> </details>

</details>

Ya lo reproduje. Había dos problemas:

- **Java incorrecto en el `PATH`:** se estaba tomando Java 8. Al ejecutar con el JDK 25 requerido por el `pom.xml`, Maven pudo arrancar.
- **Error en `SecurityConfig.java`:** mi cambio importaba `ObjectMapper` desde Jackson 2. Spring Boot 4 usa Jackson 3. Corregí el import en [SecurityConfig.java](/C:/Users/Javi/Trabajo/app-oposiciones/backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/SecurityConfig.java:1). `git diff --check` terminó sin errores.
- **Bloqueo actual del build:** `verify` falla al compilar porque falta `JwtService`, referenciado desde `AuthService.java:23` y `JwtAuthenticationFilter.java:22`. Tras corregir Jackson, esos son los cuatro errores restantes. No añadí esa clase porque pediste limitar la corrección a `SecurityConfig.java`.

Resultado: **`mvnw.cmd verify` sigue fallando por la clase `JwtService` ausente**. No pude ejecutar las pruebas HTTP en H2 porque el proyecto no compila todavía. Sólo modifiqué `SecurityConfig.java`; no hice commit ni push.

> Ya añadí JwtService.java en auth/. Usando JAVA_HOME='C:\Program Files\Java\jdk-25.0.5.1', ejecuta .\mvnw.cmd -B verify desde backend/ y comprueba en H2 aislada (sin tocar data.sql ni GlobalExceptionHandler.java): register (201 USER sin passwordHash, 400, 409), login (200, 401), ruta protegida (401) y /api/admin/** con USER (403). No modifiques archivos // [PROPIA] ni hagas commit ni push.

<details><summary>4 previous messages</summary>

> Usaré JDK 25 de forma explícita y ejecutaré `verify` desde `backend/`. Después arrancaré la API en un puerto aparte con una base H2 en memoria nueva y `spring.sql.init.mode=never`, para probar los estados HTTP sin tocar `data.sql` ni el handler global.
>
> El nuevo `JwtService.java` ya elimina el error anterior de símbolo no encontrado, pero `verify` ahora falla porque el POM no incluye JJWT: faltan `io.jsonwebtoken.*` y `Claims`. Antes de arrancar la API, revisaré la implementación y el manifiesto para precisar qué dependencia falta; sin ella no hay binario ejecutable para las comprobaciones HTTP.
>
> He confirmado que `JwtService.java` importa JJWT, pero `backend/pom.xml` no declara esa biblioteca. No puedo llegar a `verify` ni a las pruebas HTTP mientras falte: además, las instrucciones del repositorio requieren coordinar cambios de dependencias. El código de registro/login y la H2 aislada quedan bloqueados hasta decidir cómo tratar esa dependencia.
>
> Dependencia JWT
> - Añadir JJWT al pom.xml (Recomendado) — permite compilar y continuar con verify y las pruebas HTTP en H2.
> - No tocar pom.xml — dejo documentado el fallo de compilación por dependencia ausente y paro las pruebas HTTP.

</details>

`verify` ya localiza el bloqueo: `JwtService.java` importa JJWT, pero `backend/pom.xml` no incluye esa dependencia. Para continuar necesito tu decisión sobre el cambio de dependencias; te la acabo de pedir con dos opciones. Mientras tanto no puedo arrancar la API ni comprobar los casos en H2.

> añade
>
> ```xml
> <dependency>
>     <groupId>io.jsonwebtoken</groupId>
>     <artifactId>jjwt-api</artifactId>
>     <version>0.12.6</version>
> </dependency>
> <dependency>
>     <groupId>io.jsonwebtoken</groupId>
>     <artifactId>jjwt-impl</artifactId>
>     <version>0.12.6</version>
>     <scope>runtime</scope>
> </dependency>
> <dependency>
>     <groupId>io.jsonwebtoken</groupId>
>     <artifactId>jjwt-jackson</artifactId>
>     <version>0.12.6</version>
>     <scope>runtime</scope>
> </dependency>
> ```

<details><summary>4 previous messages</summary>

> Añadiré esas tres dependencias JJWT 0.12.6 al `pom.xml` tal como las indicaste. Luego ejecutaré `verify` con JDK 25 y, si compila, levantaré la aplicación con datasource H2 nuevo y sin inicializar `data.sql` para probar cada respuesta HTTP solicitada.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./backend/pom.xml` (+17 -0)
>
> </details>
>
> Las dependencias ya permiten compilar, y `verify` avanzó hasta tests: 2 pasaron y el test MVC existente de `GlobalExceptionHandlerWebTest` no pudo cargar su contexto. Ahora revisaré el motivo concreto de ese fallo y arrancaré aparte la app con H2 aislada para comprobar los seis comportamientos de auth, sin modificar esos tests ni `GlobalExceptionHandler.java`.
>
> La aplicación arrancó sobre `[OCULTO: url jdbc]` con `spring.sql.init.mode=never`; no leyó `data.sql`. El primer intento HTTP desde el entorno aislado no podía alcanzar el puerto local, pero comprobé que la API responde 401 y con `application/problem+json` al acceder sin token. Ahora haré el conjunto completo de peticiones por loopback autorizado, mostrando solo estados y campos no sensibles (no imprimiré el JWT).

</details>

Las pruebas de endpoints **pasaron** sobre una H2 en memoria nueva (`issue5check`), arrancada con `spring.sql.init.mode=never`. No se leyó ni modificó `data.sql` ni `GlobalExceptionHandler.java`.

| Caso | Resultado |
|---|---|
| Registro enviando `rol: ADMIN` | **201**, el usuario devuelto tiene rol `USER` y no incluye `passwordHash` |
| Registro inválido | **400**, `application/problem+json` |
| Email duplicado | **409**, `application/problem+json` |
| Login correcto | **200**, devuelve JWT y rol `USER` |
| Login erróneo | **401**, `application/problem+json` |
| Ruta protegida sin token | **401**, `application/problem+json` |
| `/api/admin/probe` con token USER | **403**, `application/problem+json` |

Añadí al [pom.xml](/C:/Users/Javi/Trabajo/app-oposiciones/backend/pom.xml) las tres dependencias JJWT 0.12.6 que indicaste. También queda el ajuste previo de Jackson 3 y los handlers 401/403 en [SecurityConfig.java](/C:/Users/Javi/Trabajo/app-oposiciones/backend/src/main/java/com/salesianostriana/dam/app_oposiciones/auth/SecurityConfig.java).

`.\mvnw.cmd -B verify`, con JDK 25, **compiló**, pero terminó con un error en el test existente `GlobalExceptionHandlerWebTest`: su contexto MVC intenta crear `AuthController` sin un bean `AuthService`. Los otros dos tests pasaron. No toqué ese test ni el handler global.

No modifiqué `JwtService.java` ni archivos marcados `[PROPIA]`. No hice commit ni push.