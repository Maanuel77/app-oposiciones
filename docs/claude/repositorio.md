# Configuración observada del equipo

> **Fotografía fechada.** Última actualización: 15/12/2026 (develop `35b59c6`). Este es el **único** documento con datos que caducan (versiones, commits, dependencias instaladas, estado de carpetas); las skills remiten aquí en vez de repetirlos. Si `develop` ha avanzado, ejecuta `actualizar-contexto` o, como mínimo, contrasta con los manifiestos actuales: **los archivos del repositorio prevalecen sobre esta página**.

- [Repositorio](https://github.com/Maanuel77/app-oposiciones), público.
- [Tablero facilitado por el usuario](https://github.com/users/Maanuel77/projects/8). Se leyeron las issues del repositorio; no se inspeccionaron las columnas/campos del tablero.
- `develop`: `35b59c60f1b4d2c358e2689e830f1477ca7d396c`, contiene el esqueleto Spring/Angular integrado por PR #22.
- `main`: `3072f624a1f0c00ae3451a64da2670adbfa75005`, todavía sin ese esqueleto. No partas de main para una nueva funcionalidad.
- Ambas ramas figuran protegidas. La lectura detallada de protección devolvió 403 por permisos del conector: no se pudo verificar el número nativo de aprobaciones requerido ni todas las excepciones.

## Stack declarado y comandos derivados

No se ejecutaron builds de la aplicación para preparar este paquete de instrucciones. Los siguientes comandos se derivan de los archivos leídos y deben ejecutarse en el entorno de desarrollo del equipo.

| Área | Configuración observada | Comprobación o arranque |
| --- | --- | --- |
| Backend | `backend/pom.xml`: Java 25, Spring Boot 4.2.0, Maven Wrapper, JPA, Security, Validation, Web MVC, H2, PostgreSQL, Lombok, springdoc 3.2.1. | Desde backend: `./mvnw verify`; Windows: `mvnw.cmd verify`. |
| Backend dev | `application.yml` selecciona dev por defecto; H2 temporal, data.sql, `open-in-view: false`, `hibernate.query.fail_on_pagination_over_collection_fetch: true`. | Desde backend: `./mvnw spring-boot:run`. Comprueba requisitos Java y descarga de dependencias. |
| Frontend | `frontend/package.json`: Angular ^22.2, TypeScript ~6.0.2, npm 11.19.0, Bootstrap/ng-bootstrap, Vitest. Versiones efectivas en lockfile. | Desde frontend: `npm ci`; después `npm run build` para build prod por defecto. |
| Frontend dev | angular.json define development, production y reemplazo de environment para producción. | Desde frontend: `npm start`; build dev: `npm run build -- --configuration development`. |
| Tests web | Script `test`: `ng test`; builder de unit tests. | Desde frontend: `npm test -- --watch=false`. Revisa opciones de la CLI actual si cambian; no existe script lint observado. |
| Producción | PostgreSQL persistente, SQL init never, ddl-auto update; variables DB_NAME/DB_USER/DB_PASSWORD/JWT_SECRET y configuración CORS. | No hay un compose integrado en esta fotografía; lo contempla #4. No asumas servicio PostgreSQL ya disponible. |

Los números anteriores describen lo declarado, no una garantía de compatibilidad. Verifica los manifiestos y mensajes de las herramientas. No actualices ni rebajes versiones silenciosamente para copiar un ejemplo docente.

## Estructura existente y diferencias pendientes

- Backend: paquete raíz `com.salesianostriana.dam.app_oposiciones`, con carpetas por capas (`controller`, `entity`, `dto`, `repository`, `service`, etc.) todavía mayoritariamente vacías.
- El reparto y las issues proponen dominios `auth/users`, `tests/tags`, `questions`, `attempts`, `stats`. Coordina ese acuerdo con la estructura por capas antes de duplicar paquetes o mover código compartido.
- Frontend: core/{guards,interceptors,models,services}, features/{admin,attempts,auth,profile,stats,tests}, layout y shared. Las issues hablan además de features/questions y tags; se crearán si la tarea las requiere.
- Las carpetas de configuración no equivalen a funcionalidades implementadas. Por ejemplo, la issue #1 marca Usuario como hecho, pero en la fotografía de develop no aparece aún su clase; comprueba integración y rama antes de concluir.
- Chart.js/ng2-charts están pedidos en #4, pero no constan en el package.json observado. No presupongas que ya están disponibles.
- Los archivos de configuración son YAML; no impongas `.properties` solo porque se emplearon en ejemplos anteriores.

## Personas y áreas

| Integrante | GitHub | Directorio IA | Issues / área vertical |
| --- | --- | --- | --- |
| Javier | DevJavierGomez | ia/javier | #1, #5–#8; usuarios/auth/actividad. |
| Daniel | dani08722 | ia/daniel | #2, #9–#12; tests/etiquetas/rendimiento por etiqueta. |
| Miguel Ángel | WakiTrapis | ia/miguel_angel | #3, #13–#16; preguntas/respuestas/precisión. |
| Manuel | Maanuel77 | ia/manuel | #4, #17–#20; intentos/corrección/historial/evolución. |

Para el detalle actualizado, abre la issue. También se incluye una [fotografía del backlog](backlog.json), que no se debe usar para cerrar tareas por su estado antiguo.

## Aprobaciones existentes

Archivos observados: `.github/scripts/both-owners-check.sh`, workflow `both-owners-approval.yml` y plantilla PR.

El script exige aprobación de `Maanuel77` y `DevJavierGomez` sobre el head SHA actual, excluyendo al autor. Por ello, cuando uno de esos owners es autor, el script puede pasar con una única aprobación del otro. El check comprueba una condición adicional de owners; no prueba por sí mismo el requisito docente de dos compañeros. Puede coexistir una regla nativa que exija dos, pero no se pudo leer su configuración detallada. No modifiques ni evadas las protecciones desde estas skills.

El README dice “aprobada por el Code Owner”; el guion exige al menos dos compañeros. Aplica la condición docente y señala esta discrepancia en la próxima actualización documental autorizada.

## Decisiones abiertas

Las decisiones tomadas y las pendientes (ADMIN inicial en prod, conservación de intentos históricos, permisos creador/ADMIN, límites de página y redondeo, paginación con grafos) están en [decisiones.md](decisiones.md). Resuelve solo la necesaria para la issue en curso, preguntando según el [protocolo de dudas](protocolo-dudas.md).
