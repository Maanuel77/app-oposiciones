# Planificar issue \#3

> Lee primero \`AGENTS.md\` y \`.codex/rules/app-oposiciones.rules\` para aplicar todas las convenciones del proyecto.\
> \
> Vamos a trabajar en la issue \*\*#3\*\* de GitHub. Sigue estrictamente este flujo usando las skills del repositorio:\
> \
> 1\. \*\*Planificación (\`$planificar-issue\`):\*\*\
> &#x20;  \- Accede a la issue \*\*#3\*\* (usando \`gh issue view 3\` o tu integración con GitHub) y lee su descripción y criterios de aceptación.\
> &#x20;  \- Usa \`$planificar-issue\` para analizar los archivos afectados y muéstrame el plan de implementación y la rama de Git que debemos crear/usar \*\*antes\*\* de modificar ningún archivo. Espera mi confirmación.\
> \
> 2\. \*\*Implementación (\`$backend-ad-psp\` / \`$frontend-di-pmdm\`):\*\*\
> &#x20;  \- Una vez confirme el plan, desarrolla la funcionalidad aplicando \`$backend-ad-psp\` (incluyendo las reglas de \`trampas-jpa.md\`) si afecta al backend en Spring Boot, o \`$frontend-di-pmdm\` si afecta al frontend.\
> \
> 3\. \*\*Verificación y cierre (\`$verificar-funcionalidad\`, \`$registrar-uso-ia\`, \`$preparar-pr\`):\*\*\
> &#x20;  \- Al terminar el código, ejecuta \`$verificar-funcionalidad\` para validar los casos de prueba.\
> &#x20;  \- Prepara el registro con \`$registrar-uso-ia\` y déjame listo el resumen para la Pull Request con \`$preparar-pr\`.

<details><summary>3 previous messages</summary>

> Voy a leer las reglas y el contexto del repositorio, comprobar la issue #3 y el estado de Git. Antes de tocar archivos te presentaré el plan y la rama recomendada; esperaré tu confirmación para implementar.
>
> El árbol de trabajo ya tiene cambios locales ajenos (un PDF borrado y `frontend/.vscode/` sin seguimiento); los conservaré intactos. Ahora estoy reuniendo el contenido de #3, los acuerdos del equipo y el mapa de archivos para que el plan refleje el estado real.
>
> `gh` no está instalado en este entorno, así que consultaré GitHub con la integración de solo lectura y contrastaré la issue con el código local. También detecté que la rama actual se llama como una rama de #3 pero apunta al commit de `develop`; comprobaré su referencia remota antes de recomendar si reutilizarla.
</details>

## Plan issue #03 — UI Kit, entidades Pregunta/Respuesta y seed

He aplicado `$planificar-issue` y he leído `AGENTS.md`, `.codex/rules/app-oposiciones.rules` y el contexto del proyecto.

La [issue #3](https://github.com/Maanuel77/app-oposiciones/issues/3) está abierta, asignada a WakiTrapis y no tiene comentarios. `gh` no está instalado; consulté la descripción y los comentarios mediante la integración de GitHub. La issue marca el trabajo de Figma como terminado; el checkout local no contiene exportaciones de Figma en `docs/`, así que no puedo comprobar esa evidencia aquí.

**Objetivo:** implementar las entidades `Pregunta` y `Respuesta` en el paquete `questions/` y completar el bloque de preguntas y respuestas de `data.sql` para el perfil `dev`, con ejemplos de oposición de respuesta única y múltiple.

| Capa | Archivos o paquetes | Acción prevista |
|---|---|---|
| Figma/UI | `/docs` | Sin cambios de implementación: la issue lo marca terminado. La evidencia no aparece en este checkout. |
| Backend, modelo | `backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/` | Crear `Pregunta` y `Respuesta` según el contrato de la issue. |
| Backend, asociaciones | Entidades existentes de `tests/` y `questions/` | Vincular `Pregunta` con `Test` y `Respuesta` con `Pregunta`; comprobar el paquete y el modelo existentes antes de decidir las referencias. |
| Seed de desarrollo | `backend/src/main/resources/data.sql` | Completar el bloque de preguntas y respuestas; conservar los demás bloques. |
| Angular / API | — | No aplica: la issue no pide pantallas funcionales, endpoints ni DTOs. |

**Contrato y reglas:** sin endpoint ni DTO en esta issue. En JPA, `Pregunta.test` será `@ManyToOne(fetch = LAZY)`; `Pregunta.respuestas`, `@OneToMany(fetch = LAZY, cascade = ALL, orphanRemoval = true)`; y `Respuesta.pregunta`, `@ManyToOne(fetch = LAZY)`. El seed va solo en el perfil `dev`; `application-prod.yml` ya configura `spring.sql.init.mode: never`. Para las asociaciones aplicaré las reglas de `trampas-jpa.md`. Esto cubre las partes pertinentes de R-JPA y R-ENV; D-03 fija para otras issues la separación entre DTO de pregunta admin y de examen, que queda fuera de este alcance.

**Dependencias:** `Test` todavía no existe en el código de `develop` y la issue #2 lo contempla en `tests/`. Antes de implementar referencias y SQL, habrá que comprobar cómo integró el equipo esa entidad. La arquitectura reserva `questions/` para Miguel Ángel y el bloque 3 de `data.sql` para él. No se requieren cambios en `pom.xml`, seguridad ni el handler global.

**Aceptación comprobable:** asociaciones con los tipos de carga indicados; seed con preguntas de respuesta única y multirrespuesta (al menos dos correctas), distintas puntuaciones y textos de oposición; arranque dev con el seed aplicado; producción sin carga de datos de prueba. Verificaré con los comandos reales del backend y pruebas de persistencia pertinentes después de implementar.

**Decisiones:** requisitos docentes R-JPA y R-ENV; alcance y atributos según la issue #3; D-03 no amplía esta tarea. P-05 no aplica porque no se añade paginación. Decisión menor: mantener el esquema y el orden del bloque de `data.sql` indicado por la arquitectura.

**Rama recomendada:** `feat/03-figma-uikit-question-entities`, desde `develop`, como sugiere la issue. No aparece entre las ramas locales/remotas listadas. La rama actual se llama `3-03-ui-kit-base-en-figma-entidades-preguntarespuesta-lazy-y-seed-datasql`, pero sigue exactamente a `develop` y su rama remota homónima está divergida; recomiendo crear la rama sugerida tras tu confirmación.

**Estado local:** hay un PDF borrado y `frontend/.vscode/` sin seguimiento. Los preservaré; no he modificado archivos ni cambiado de rama.

Cuando confirmes el plan, crearé la rama recomendada y continuaré con la implementación.

> okey, procede

<details><summary>2 previous messages</summary>

> Confirmado. Empiezo la implementación con `$backend-ad-psp`: crearé `feat/03-figma-uikit-question-entities` desde `develop`, conservaré los cambios locales detectados y revisaré cómo resolver la dependencia con `Test` antes de editar el modelo o el seed.
>
> El cambio de rama falló porque el entorno denegó escribir `.git/index.lock`; no llegó a cambiar de rama ni a modificar archivos. Solicito permiso para crear la rama local desde `develop` y continuar.
</details>

He creado `feat/03-figma-uikit-question-entities` desde `develop`. No he editado archivos; siguen intactos los cambios locales preexistentes.

La implementación está bloqueada por una dependencia de la issue #2: `Pregunta` debe relacionarse con `Test`, pero esa entidad aún no existe en `develop`. La #2 sigue abierta, está asignada a Daniel y le corresponde el paquete `tests/`. Añadirla desde esta rama afectaría el área de otro compañero y podría duplicar su trabajo.

❓ **DECISIÓN NECESARIA — dependencia con #2**

**Contexto:** Para que las entidades de #3 compilen con la asociación requerida, hace falta integrar `Test`, cuyo trabajo pertenece a la issue #2.

A) **Esperar a que se integre la entidad de #2** (Recomendado) — evita duplicar o interferir con el trabajo de Daniel; la implementación de #3 queda en pausa hasta entonces.

B) **Ampliar #3 para incluir también `Test` en `tests/`** — adelanta la dependencia en esta rama, pero solapa el alcance asignado a Daniel y requiere coordinar ese contrato.

Responde A o B, o indica otra alternativa. Mientras tanto no avanzaré con los archivos dependientes.

> mi compañero esta tambien a la espera de que cree las entidades para que sus asociaciones funcionen, vamos a crear las nuestras aunque no compile el programa, dejalas listas para que cuando el suba sus cambios se fusionen adecuadamente sin fallos

<details><summary>9 previous messages</summary>

> Entendido: dejaré las entidades de #3 preparadas para enlazarse con `Test` cuando entre el trabajo de #2, aunque mientras tanto el proyecto no compile. El repositorio no incluye el material docente local; me ceñiré al contrato de las issues y a las reglas JPA del proyecto. Estoy comprobando ahora el contrato de preguntas de las issues relacionadas para que tipos y nombres coincidan al integrar.
>
> <details><summary>Created 2 files</summary>
>
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Pregunta.java` (+117 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Respuesta.java` (+67 -0)
>
> </details>
>
> El seed de #3 necesita una fila de `Test`, pero #2 aún no garantiza ninguna en `data.sql`. ¿Qué preparo?
> - Dejarlo pendiente hasta que #2 aporte un Test dev (Recomendado)
> - Usar `test_id=1` y coordinar que #2 cree ese Test
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Pregunta.java` (+3 -0)
>
> </details>
>
> Las dos entidades ya están creadas en `questions/`: ambas asociaciones son LAZY, `Pregunta` conserva las respuestas con cascada y borrado huérfano, y el lado dueño apunta a `tests.Test` según #2. El seed está pendiente de la decisión que te envié porque necesita un `Test` de desarrollo existente o un acuerdo explícito sobre el ID que aportará la otra issue.
>
> **El seed de #3 necesita una fila de Test, pero #2 aún no garantiza ninguna en data.sql. ¿Qué preparo?**
>
> Dejarlo pendiente hasta que #2 aporte un Test dev (Recomendado)
>
> He seguido tu elección: dejaré los inserts de preguntas para cuando #2 aporte una fila `Test` de desarrollo, evitando una FK inventada. Ahora comprobaré el resultado disponible; el `verify` puede parar en la referencia deliberadamente pendiente a `tests.Test`.
>
> El `verify` no llegó a Maven: el wrapper no pudo crear su distribución en la caché del usuario por permisos del entorno. Para completar la comprobación, solicitaré permiso para ejecutar el mismo comando fuera del sandbox.
>
> El control confirma el bloqueo de compilación esperado por la ausencia de `tests.Test`. Para preparar la PR según la skill también hay que comparar con el último `develop`; `git fetch` fue bloqueado al escribir `.git/FETCH_HEAD`, así que pediré permiso para esa lectura remota.
</details>

## Entidades de #3

He creado la rama `feat/03-figma-uikit-question-entities` y añadido las entidades:

- [Pregunta.java](./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Pregunta.java): enunciado, puntuación decimal, explicación opcional, relación LAZY con `tests.Test` y respuestas con LAZY, cascada y `orphanRemoval`.
- [Respuesta.java](./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/questions/Respuesta.java): texto, indicador de corrección y relación LAZY con `Pregunta`.

El mapeo espera que la entidad de #2 esté en `com.salesianostriana.dam.app_oposiciones.tests.Test`; en su lado inverso, la colección de preguntas deberá usar `mappedBy = "test"`.

## Verificación

| Criterio | Comprobación | Resultado |
|---|---|---|
| Entidades y asociaciones de #3 | Revisión del código y anotaciones JPA | **PASA** estáticamente |
| Seed de preguntas | Acordamos esperar a que #2 aporte un `Test` de desarrollo | **PENDIENTE** |
| Build backend | `backend: .\mvnw.cmd verify` | **BLOQUEADO**: compilación detenida porque todavía no existe `tests.Test`; no se ejecutaron los tests |
| Figma | La issue lo marca completado; no encontré la evidencia en este checkout | **PENDIENTE** de evidencia local |

La compilación falla por la dependencia acordada, no por una asociación con una entidad presente. No añadí filas a `data.sql` para evitar inventar un ID de `Test`.

## Preparación de PR

Todavía no está lista para revisión humana: falta el seed, integrar el `Test` de #2, verificar el build y añadir la exportación de IA. Además, `origin/develop` avanzó cuatro commits desde la base de esta rama. No he integrado esos cambios ni he publicado nada.

**Título provisional:** `[#03] Add lazy JPA question and answer entities`

**Descripción provisional:** Añade las entidades JPA `Pregunta` y `Respuesta`, con asociaciones LAZY y gestión de respuestas en cascada. El seed queda pendiente hasta que #2 proporcione un `Test` de desarrollo. Referencia: `#3` — sustituir por `Closes #3` cuando el alcance esté completo.

Para preparar la rama final, la skill de PR pide decidir cómo incorporar el `develop` actualizado. El equipo no fija una preferencia:

A) **Rebase sobre `origin/develop`** (Recomendado) — deja una historia lineal; habría que repetir la verificación.

B) **Merge de `origin/develop`** — conserva la historia de integración y añade un commit de merge.

## Registro de IA

No he creado un archivo de exportación: Codex no permite que exporte por ti esta conversación. Copia la conversación completa —no un resumen— en `ia/miguel_angel/issue-03_pregunta-respuesta_2026-12-16.md` y avísame para revisar que esté completa y sin secretos.

He dejado intactos los cambios preexistentes: el PDF borrado y `frontend/.vscode/` sin seguimiento.
