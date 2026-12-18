# Nota técnica y evaluación IA — Issue #05 (Spring Security, JWT y Auth)

> **Nota complementaria — no sustituye a la exportación completa del chat.**

## 1. Ficha de trazabilidad

- **Proyecto:** `app-oposiciones`
- **Alumno:** Javier `<Gómez>`
- **Issue / Rama:** `#5` / `feat/05-spring-security-jwt-auth`
- **Herramienta de IA:** Codex (modelo exacto no indicado en la exportación)
- **Fecha:** `2026-12-17`
- **Exportación completa asociada:** `ia/javier/issue-05-spring-security-jwt_2026-12-17.md`
- **Redacciones aplicadas en la exportación:** se sustituyó la URL de la base H2 temporal en memoria (`issue5check`) por `[OCULTO: url jdbc]` por la regla de búsqueda `jdbc:` de `registrar-uso-ia`. No se imprimieron tokens JWT, contraseñas ni claves largas.

---

## 2. Análisis crítico de errores, decisiones y validación

### 2.1. Errores y bloqueos detectados durante la sesión

1. **Import de `ObjectMapper` incompatible en `SecurityConfig.java`:** Codex importó `ObjectMapper` desde Jackson 2, lo que generó 3 errores de compilación porque el proyecto usa Spring Boot `4.2.0` (Jackson 3). Se corrigió el import en `SecurityConfig.java` al reproducir `.\mvnw.cmd -B verify`.
2. **Diagnóstico inicial incorrecto del Maven Wrapper:** en el primer intento `.\mvnw.cmd -B verify` quedó 60 s sin salida y Codex lo atribuyó a bloqueo de descarga de Maven `3.10.2`. La causa real era que el `PATH` tomaba Java 8 en lugar del JDK 25 indicado en `backend/pom.xml`. Se resolvió fijando `JAVA_HOME='C:\Program Files\Java\jdk-25.0.5.1'`.
3. **Ausencia inicial de `JwtService.java` y dependencias JJWT:** Codex detectó 4 errores de referencia a `JwtService` desde `AuthService.java:23` y `JwtAuthenticationFilter.java:22`, y respetó el límite de no crear archivos fuera de `SecurityConfig.java`. Tras incorporar `JwtService.java`, faltaban `io.jsonwebtoken.*` y `Claims` en `backend/pom.xml`. Codex pidió confirmación antes de editar ese archivo compartido y se autorizó añadir `jjwt-api`, `jjwt-impl` (`runtime`) y `jjwt-jackson` (`runtime`) en versión `0.12.6`.
4. **Diferencia menor en el idioma de `title` (`ProblemDetail`):** `AuthExceptionHandler.java` asigna títulos en español (`"Email ya registrado"`, `"Credenciales inválidas"`), mientras `SecurityConfig.java` deja los títulos por defecto en inglés (`"Unauthorized"`, `"Forbidden"`). Ambos cumplen `application/problem+json` (RFC 9457).
5. **Validación de usuario inactivo (`activo`):** `CustomUserDetailsService` marca `.disabled(!usuario.isActivo())`, bloqueando nuevos inicios de sesión en `login(...)`; `JwtAuthenticationFilter` no vuelve a comprobar `userDetails.isEnabled()` para tokens ya emitidos mientras no caduquen.
6. **Acceso a recursos externos:** Codex no tuvo acceso a GitHub ni encontró `backend/checklist.md`; usó las copias locales `docs/claude/backlog.json` y `.claude/skills/revisar-pr/checklist.md`.

### 2.2. Evidencias de validación ejecutadas

- **Pruebas HTTP sobre H2 aislada en memoria (`spring.sql.init.mode=never`, sin leer `data.sql` ni modificar `GlobalExceptionHandler.java`):**

| Caso probado | Resultado observado |
| :--- | :--- |
| Registro enviando `rol: ADMIN` | **201**, usuario devuelto con rol `USER` y sin `passwordHash` |
| Registro inválido (Bean Validation) | **400**, `application/problem+json` |
| Email duplicado | **409**, `application/problem+json` |
| Login correcto | **200**, devuelve JWT y rol `USER` |
| Login erróneo | **401**, `application/problem+json` |
| Ruta protegida sin token | **401**, `application/problem+json` |
| `/api/admin/probe` con token `USER` | **403**, `application/problem+json` |

- **Resultado de `.\mvnw.cmd -B verify` (JDK 25):** compila correctamente; de los 3 tests existentes, 2 pasaron y falló `GlobalExceptionHandlerWebTest` porque su contexto MVC intenta crear `AuthController` sin un bean `AuthService`. No se modificó ese test ni `GlobalExceptionHandler.java` por pertenecer a código compartido ajeno; queda anotado como pendiente de coordinación.
- **Prueba HTTP pendiente:** ruta protegida enviando `Authorization: Bearer token-invalido` esperando `401` con `application/problem+json`.
- **Valoración del desempeño de la IA:** útil para detectar el conflicto Java 8/25, localizar `JwtService.java` y JJWT ausentes, respetar los límites de archivos ajenos y ejecutar los 7 casos HTTP. Requirió revisión humana por el import inicial de Jackson 2 y el diagnóstico erróneo del bloqueo de Maven.

---

## 3. Análisis de los prompts (`Ingeniería de Prompts`)

| Prompt real enviado | Rol / Persona | Tarea clara | Contexto | Observación |
| :--- | :--- | :--- | :--- | :--- |
| Turno 1 (`Retoma únicamente la issue #5...`) | No especificado | Presente (3 tareas numeradas y restricciones) | Presente (rama, archivos a leer, límites, H2 aislada, contrato) | Acota archivos y pruebas; sin rol explícito. |
| Turno 2 (`hay errores que me dan`) | No especificado | Aviso de fallo de compilación sin indicar comando | Sin log adjunto; la IA pidió el mensaje completo | Mensaje breve de seguimiento; en el siguiente turno se reprodujo el error en el proyecto. |
| Turno 3 (`averigualo`) | No especificado | Orden directa para reproducir y localizar el fallo | Implícito (proyecto y rama ya abiertos en Codex) | Permitió que Codex ejecutara `verify`, detectara Java 8/25, Jackson 2/3 y `JwtService.java`. |
| Turno 4 (`Ya añadí JwtService.java...`) | No especificado | Presente (ejecutar `verify` y 7 casos HTTP) | Presente (`JAVA_HOME`, H2 aislada, restricciones) | Preciso y reproducible. |
| Turno 5 (`añade <dependency>...`) | No especificado | Presente (bloque XML exacto) | Implícito (respuesta a la opción pedida por Codex) | Decisión explícita sobre `backend/pom.xml`. |

**Ejemplo de mejora para futuras sesiones (referencia; no sustituye a los prompts reales del archivo principal):**

> **Rol / Persona:** Actúa como desarrollador Java 25 y Spring Boot 4.2 especializado en Spring Security y JWT, alineado con las plantillas de clase del proyecto.
> **Tarea clara:** Reproduce el error de compilación ejecutando `.\mvnw.cmd -B verify` desde `backend/`, muestra desde la primera línea `[ERROR]`, identifica la causa raíz y propón el cambio mínimo sin modificar archivos ajenos.
> **Contexto:** Proyecto `app-oposiciones`, rama `feat/05-spring-security-jwt-auth`, `JAVA_HOME='C:\Program Files\Java\jdk-25.0.5.1'`. No modifiques `GlobalExceptionHandler.java`, `data.sql` ni archivos `// [PROPIA]`.

---

## 4. Trazabilidad y procedencia del código

| Archivo | Etiqueta en código | Parte de IA | Parte modificada o desarrollada por el alumno | Justificación técnica |
| :--- | :--- | :--- | :--- | :--- |
| `auth/JwtAuthenticationFilter.java` | `// [IA]` | Filtro completo basado en `OncePerRequestFilter` (`10_SeguridadJWT/JwtAuthenticationFilter.java`). | Revisión de lectura de `Authorization: Bearer `, integración con `JwtService` y `CustomUserDetailsService` y continuación de la cadena de filtros. | Reconstruye el `SecurityContextHolder` en cada petición porque la API es `STATELESS`. |
| `auth/CustomUserDetailsService.java` | `// [IA]` | Implementación de `UserDetailsService` usando `User.builder()...roles(...)` (`08_SeguridadBasica`). | Comprobación de que `email` actúa como username, `roles(...)` genera `ROLE_*` y `activo` se refleja en `.disabled(!usuario.isActivo())`. | Conecta Spring Security con los usuarios reales de base de datos. |
| `auth/AuthService.java` | `// [IA MODIFICADA]` | Estructura `@Service`, `@RequiredArgsConstructor` y `authenticationManager.authenticate(...)` (`10_SeguridadJWT/AuthService.java`). | Integración de `register(...)` con `@Transactional`, `BCryptPasswordEncoder`, `Rol.USER` fijo, control de duplicado (`409`) y traducción de `AuthenticationException` a `401`. | Impide escalado de privilegios aunque el JSON de entrada envíe `rol: ADMIN`. |
| `auth/AuthController.java` | `// [PROPIA]` | Ninguna en el controlador mostrado. | Controlador REST completo (`POST /api/auth/register` -> `201`, `POST /api/auth/login` -> `200`) con `@Valid @RequestBody` y `ResponseEntity<AuthResponseDto>`. | Mantiene la capa HTTP desacoplada y no devuelve la entidad `Usuario` ni `passwordHash`. |
| `auth/AuthExceptionHandler.java` | `// [IA MODIFICADA]` | `@RestControllerAdvice` con `@Order(Ordered.HIGHEST_PRECEDENCE)` devolviendo `ProblemDetail` para `409` y `401`. | Revisión de títulos en español (`"Email ya registrado"`, `"Credenciales inválidas"`) sin modificar `GlobalExceptionHandler.java`. | Cumple RFC 9457 sin conflictos en el archivo compartido de errores. |
| `auth/SecurityConfig.java` | `// [IA MODIFICADA]` | Handlers `AuthenticationEntryPoint` (`401`) y `AccessDeniedHandler` (`403`) con `ProblemDetail` y corrección de `ObjectMapper` a Jackson 3 añadidos por Codex. | Verificación de compatibilidad con `08_SeguridadBasica/SecurityConfig.java`, reglas de rutas y preservación de `GlobalExceptionHandler.java`. | Los errores `401` y `403` de la cadena de filtros ocurren antes de MVC y no pasan por `@RestControllerAdvice`. |
| `auth/JwtService.java` | `// [IA]` | Emisión y validación JJWT basada en `09_JWT/JwtProvider.java`. | Integración con propiedades `app.security.jwt.*` y comprobación de compilación. | Centraliza firma, emisor, caducidad y extracción de claims (`subject`, `role`). |
| `backend/pom.xml` | Archivo compartido | Inserción de las 3 dependencias JJWT realizada por Codex tras autorización. | Autorización expresa para añadir `jjwt-api`, `jjwt-impl` (`runtime`) y `jjwt-jackson` (`runtime`) `0.12.6`. | Requeridas para compilar y serializar tokens JWT en `JwtService.java`. |

Archivos de `auth/` cuya cabecera (`// [IA]`, `// [IA MODIFICADA]` o `// [PROPIA]`) debe comprobarse antes del commit: `RegisterRequestDto.java`, `LoginRequestDto.java`, `UserResponseDto.java`, `AuthResponseDto.java`, `EmailAlreadyRegisteredException.java` e `InvalidCredentialsException.java`.