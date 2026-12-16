# Requisitos y procedencia

Revisión del 15/12/2026. Alcance: AD/PSP y DI/PMDM. OPT excluida por el usuario. Este archivo es una interpretación operativa del guion, no una nueva rúbrica.

Fuente principal G1: [Guion del proyecto v1.0, copia PDF](../docentes/00_Proyecto_comun/Guion_proyecto_v1.0.pdf), [Google Doc original](https://docs.google.com/document/d/1v8ROhVEUdVMJbpjv5LrXd-rxyTo9Pq8DD-T_khhTWwM/edit). Las páginas siguientes cuentan la portada como página 1.

## Obligaciones del proyecto

| ID | Requisito | Fuente G1 | Evidencia adecuada |
| --- | --- | --- | --- |
| R-DOM | Modelo mínimo Test (nombre, etiquetas, preguntas), Pregunta (enunciado, opciones, una o varias correctas y posible puntuación en el test), Realización (usuario, respuestas, resultado), Usuario y relaciones auxiliares. Gestión lógica y realización repetida de tests. | p. 2, modelo y funcionalidades | Modelo, endpoints y recorrido de creación/realización, con un segundo intento y multirrespuesta. |
| R-DTO | Todos los endpoints necesarios; nunca devolver entidades, siempre DTOs. | p. 2, API | Contratos y JSON real, incluidas colecciones y subobjetos. |
| R-AUTH | JWT, roles USER/ADMIN, registro, login y cambio de contraseña. | p. 2, API | Pruebas de autenticación, permisos y cambio de contraseña; registro sin escalado de rol. |
| R-VAL | Bean Validation para entradas. | p. 2, API | Datos inválidos rechazados, incluidos DTOs anidados. |
| R-ERR | Gestión unificada de errores usando Problem Details. | p. 3, API | Respuestas reales de validación, dominio y seguridad con formato coherente. |
| R-JPA | Asociaciones LAZY, consultas con diferentes estrategias usando grafos de entidad y paginación. | p. 3, API | Mapping efectivo, consultas y páginas correctas con datos representativos. |
| R-ENV | API dev y prod; dev puede usar datos de prueba y BD temporal; prod BD limpia y persistente. | p. 3, API | Configuración, arranque aislado de prod sin semillas y persistencia entre reinicios. |
| R-UI | Figma y cliente Angular organizado en pages/components/services/interceptores. | p. 3, web | Prototipos verificables y pantallas integradas. |
| R-WAUTH | Login para todos, registro USER, pantallas privadas; menús, acciones y páginas por rol mediante AuthGuard; interceptor JWT. | p. 3, web | Roles, URL directa, flujo de sesión y cabecera JWT a la API. |
| R-FORM | Reactive Forms y environments dev/prod. | p. 3, web | Formularios y builds/configuración de ambos entornos. |
| R-STAT | Librería de gráficos para estadísticas de tests realizados por el usuario. | p. 3, web | Gráficos alimentados por estadísticas reales y acotadas al usuario. |
| R-VERT | Cada miembro trabaja en todas las fases y tecnologías con reparto vertical; no especialización permanente frontend/backend. | p. 3, metodología | Autoría y aportación por funcionalidad a lo largo del proyecto. |
| R-GIT | Issue → rama → PR; rama principal de trabajo protegida con al menos dos miembros que revisen y aprueben. | p. 3, metodología | PR, revisiones de compañeros y regla de protección. |
| R-IA | Si se usa IA, entregar sesiones reales por integrante, exportando la última conversación e interacción completa de cada tarea como tarea_fecha en PDF o MD dentro de ia/nombre; comprender el código aportado. | p. 4, IA | Exportaciones completas y explicación del alumno. Conservar también sesiones previas es una convención adicional de este proceso. |
| R-ENT | Antes del 23/12/2026 11:00 Europe/Madrid; commit etiquetado v1.0. Cada módulo evalúa por separado. | p. 4, evaluación | Commit final validado, tag y entrega dentro de plazo. |

No se exige una clase concreta para cada responsabilidad si el guion no la nombra. El equipo sí puede acordar nombres y patrones en sus issues. La verificación comprueba el comportamiento, no solo anotaciones presentes.

## Recomendaciones docentes

- Team Leader como interlocutor; Kanban y límite de WIP: recomendaciones, G1 p. 3.
- IA permitida y recomendada, no obligatoria; brainstorming de extras opcional, G1 pp. 2 y 4.
- Mono o multirrepo: ambos admitidos, G1 p. 3. Este equipo eligió monorepo.

## Acuerdos propios del equipo

La lista viva de decisiones (con ID para citarlas) está en [decisiones.md](decisiones.md); este apartado resume su origen.

Fuentes: README, `docs/ARQUITECTURA_Y_REPARTO.md`, plantilla PR y issues #1–#20 de [app-oposiciones](https://github.com/Maanuel77/app-oposiciones), fotografía de `develop` en `35b59c60f1b4d2c358e2689e830f1477ca7d396c`.

- Ramas desde `develop`, PR hacia `develop`, integración estable final en `main`.
- Spring Boot/Angular, PostgreSQL prod/H2 dev, records DTO y BCrypt donde lo indican las issues; los manifiestos concretan versiones.
- Chart.js/ng2-charts y cuatro gráficos: actividad (#8), etiquetas (#12), precisión (#16), evolución/dashboard (#20). El guion solo exige una librería y estadísticas.
- #13 distingue DTOs admin/examen y oculta `esCorrecta` en el examen. #14 usa FormArray para opciones dinámicas.
- #17 corrige por igualdad exacta del conjunto de respuestas correctas, suma las puntuaciones de aciertos y calcula nota sobre diez. Esa fórmula es acuerdo del equipo, no una fórmula dictada por el guion.
- #18 restringe intento al dueño/ADMIN. #19 contempla historial propio y global ADMIN.
- Revisión independiente de IA en sesión nueva, revisión del último commit y conservar todas las sesiones: convenciones recomendadas por este proceso, adicionales a la literalidad del guion.

No amplíes el alcance de una issue basándote únicamente en una recomendación de este documento. Señala contradicciones entre acuerdos y guion antes de implementar una solución incompatible.

## Material anterior del curso

Consulta [el índice de fuentes](../docentes/INDICE_FUENTES.md) (solo existe si has copiado el material docente en local; ver [fuentes.md](fuentes.md)). Los exámenes UD1/UD2 y la rúbrica del proyecto anterior de registro de jornada muestran técnicas y criterios trabajados. No son las rúbricas específicas de esta entrega.

OpenAPI/Swagger, mensajes externalizados, Lombok, SoftDelete, consultas derivadas/JPQL y especificaciones aparecen en material previo. Su presencia no convierte todos esos elementos en mínimos de este proyecto. Usa lo que pida la issue y sea compatible con las reglas vigentes. Una prohibición de IA o limitación técnica de un examen individual no se traslada al interdisciplinar.

En la recopilación del 15/12/2026 no se localizaron las rúbricas específicas de esta entrega. Eso no prueba que sigan sin publicarse: comprueba Classroom o la documentación docente aportada al actualizar estas instrucciones. No inventes ponderaciones ni nota prevista.

## Correcciones a la extracción de NotebookLM

- Es falsa su afirmación de que faltan las entidades en el guion: el modelo mínimo ocupa la página 2.
- El reparto de requisitos Angular entre DI y PMDM de aquella tabla era una inferencia. Aquí se mantienen juntos; cada módulo conserva su evaluación independiente.
- “No encontrar FetchType.EAGER” no demuestra LAZY: hay asociaciones cuyos valores predeterminados son EAGER. Audita el mapping efectivo.
- No todos los errores de seguridad pasan por `@RestControllerAdvice`; comprueba también el filtro y los handlers correspondientes.
- La ausencia de N+1, la paginación y la cobertura de permisos requieren observación o pruebas pertinentes, no buscar nombres de anotaciones.

La recopilación local original aporta 73 fuentes preparadas para NotebookLM, además de repositorios originales y enlaces. El usuario informa de 77 fuentes en su cuaderno; las cuatro adicionales no se han inspeccionado aquí y no se presume su contenido.
