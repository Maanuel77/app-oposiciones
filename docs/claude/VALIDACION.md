# Validación del paquete

Preparado el 15/12/2026. Se contrastó el texto de NotebookLM con el PDF original del guion, se leyeron los manifiestos y documentos del repositorio y las issues #1–#20, y se consultó la documentación oficial de Claude Code para las rutas de skills y el contexto de proyecto.

## Comprobaciones automáticas del contenido

- Seis archivos SKILL.md, con nombre coincidente con su directorio y descripción presente. Se comprobó la estructura simple de cabecera; no se ejecutó el cargador de Claude Code.
- Dos skills de invocación manual: revisar-pr y registrar-uso-ia.
- 22 enlaces locales de las instrucciones resueltos correctamente en la comprobación inicial.
- 910 archivos del paquete docente original copiados con identidad SHA-256 de contenido.
- Fotografía JSON con exactamente las issues #1–#20, sin confundir las PR #21/#22 con issues de trabajo.
- CLAUDE.md de 53 líneas. Ningún token de GitHub detectado en los archivos nuevos de instrucciones y backlog.

## Revisión documental de escenarios

Esta tabla comprueba que las instrucciones contienen una respuesta apropiada; no representa ejecuciones de Claude ni pruebas de la aplicación.

| Situación | Respuesta prevista por las instrucciones |
| --- | --- |
| NotebookLM afirma que no hay modelo de entidades. | Consultar G1 p. 2 y preservar Test/Pregunta/Realización/Usuario, respuestas múltiples y relaciones. |
| Un examen previo prohíbe IA o una técnica. | Conservar el alcance de ese examen; aplicar el guion interdisciplinar para esta entrega. |
| Ejemplo docente devuelve entidad directamente. | Reutilizar la explicación pertinente, adaptar salida a DTO y comprobar subobjetos. |
| Se pide SoftDelete solo porque aparece en UD2. | Distinguir criterio previo de obligación actual; aplicarlo si es acuerdo/solución pertinente a la issue. |
| La issue solo afecta documentación o infraestructura. | Justificar capas no aplicables sin fabricar cambios en frontend/backend. |
| Se pide verificar LAZY buscando ausencia de EAGER. | Comprobar mapping efectivo y valores predeterminados, no solo una búsqueda textual. |
| EntityGraph carga una colección con Pageable. | Verificar SQL, páginas y totales; conservar el control Hibernate y adaptar estrategia si hace falta. |
| Falta la exportación completa de IA. | Mantenerla pendiente, solicitar el export real y no generar una conversación ficticia. |
| El check de owners pasa con una sola aprobación. | Mantener el requisito de dos compañeros y declarar no verificada la protección nativa detallada. |
| Una issue figura marcada pero su clase no está en develop. | Comprobar rama/commit e integración; no dar por hecho el cumplimiento. |

## Límites

No se ejecutaron Claude Code, Maven, npm ni pruebas de la aplicación. No se editaron el repositorio, las issues, el tablero o las protecciones. La configuración detallada de protección no fue accesible por el conector (403). Las columnas del tablero y cuatro fuentes adicionales del NotebookLM no se inspeccionaron. La evidencia de ejecución y las aprobaciones se deben obtener durante el desarrollo real.

## Versión 2 (16/12/2026)

Comprobado con `docs/claude/herramientas/validar_paquete.py`:

- 10 skills de Claude Code: frontmatter válido, `name` igual a la carpeta, descripción ≤ 1024 caracteres, solo claves documentadas (`argument-hint`, `disable-model-invocation`, `context: fork`, `agent`, `background`, `disallowed-tools`) y menos de 500 líneas.
- 10 skills de Codex generadas en `.agents/skills/` e idénticas a lo que produce el generador. Solo usan `name` y `description`, sin `$ARGUMENTS`, y llevan `agents/openai.yaml` con `allow_implicit_invocation: false` en las 4 manuales.
- Sin datos fechados (versiones o SHA) dentro de las skills; esos datos están solo en `repositorio.md`.
- Enlaces relativos resueltos; `CLAUDE.md` importa `@AGENTS.md`; `AGENTS.md` < 32 KiB; `settings.json` es JSON válido; sin patrones de tokens.
- Ninguna skill aislada (`context: fork`) depende de `AskUserQuestion`, que no está disponible en subagentes.

Contrastado con la documentación oficial: Claude Code (skills, permisos, `/export`) y Codex (`.agents/skills`, `agents/openai.yaml`, `AGENTS.md`, `.codex/rules` con `prefix_rule`).

No comprobado: carga real en Claude Code y Codex, comportamiento de las reglas de permisos con comandos reales, ni la sintaxis de reglas de Codex con `codex execpolicy check` (Codex no está instalado en el equipo donde se preparó). Documentación de Codex consultada: sin comando de exportación de sesiones y sin herramienta documentada de preguntas de opción múltiple; por eso el protocolo usa un bloque de texto con opciones A/B/C.
