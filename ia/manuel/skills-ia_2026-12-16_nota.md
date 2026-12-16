# Nota de uso de IA — Skills de IA para Claude Code y Codex

| | |
| --- | --- |
| **Integrante** | Manuel |
| **Tarea** | Instrucciones y skills compartidas para trabajar con IA en el proyecto |
| **PR** | [#23 — docs/skills-ia → develop](https://github.com/Maanuel77/app-oposiciones/pull/23) |
| **Fecha** | 16/12/2026 |
| **Herramienta** | Claude Code (app de escritorio), modelo Claude Opus |
| **Conversación completa** | `ia/manuel/skills-ia_2026-12-16.md` (exportación real de la sesión) |

> Esta nota **complementa** la exportación de la conversación; no la sustituye. Resume qué se pidió, qué decidí yo y qué tengo que saber explicar.

---

## 1. Objetivo

Yo había diseñado un primer paquete de seis skills a partir del guion del proyecto, las issues #1–#20 y el material docente del curso. Quería que la IA:

1. revisara ese paquete de forma crítica antes de integrarlo;
2. aplicara las mejoras y añadiera una versión para ChatGPT Codex, para que todo el equipo pueda usar las mismas reglas con cualquiera de las dos herramientas;
3. me consultara con preguntas de opción múltiple cuando tuviera dudas, en lugar de suponer.

## 2. Cómo se desarrolló la sesión

| Paso | Lo que pedí | Lo que hizo la IA | Lo que decidí yo |
| --- | --- | --- | --- |
| 1 | Revisar las skills (sin implementarlas) y escribir una guía de uso | Leyó el paquete y lo contrastó con el repositorio. Señaló los puntos fuertes y 8 mejoras | — |
| 2 | Aplicar todas las mejoras y crear la versión Codex | Antes de empezar me hizo 4 preguntas de opción múltiple | Las 4 respuestas de la tabla siguiente |
| 3 | — | Consultó la documentación oficial de Claude Code y de Codex y reescribió el paquete | — |
| 4 | Quitar el LEEME y subirlo | Creó la rama `docs/skills-ia` desde `develop`, validó el paquete e hizo el commit | Quitar la línea «Co-Authored-By» del commit |
| 5 | Abrir la PR | Abrió la PR #23 hacia `develop` con la plantilla del repositorio | — |

### Decisiones que tomé en las preguntas de la IA

| Pregunta | Opción elegida | Motivo |
| --- | --- | --- |
| ¿Dónde dejar el paquete mejorado? | Carpeta aparte + zip | Revisarlo antes de meterlo en el repositorio |
| ¿Cómo hacer la versión Codex? | El mismo paquete para ambas herramientas | Un solo lugar para las reglas, sin duplicarlas |
| ¿Qué protecciones poner? | Secretos + push a ramas protegidas | Evitar que la IA lea `token.txt` o haga push a `main`/`develop` |
| ¿Cuándo debe preguntar la IA? | Solo en decisiones reales | Que no pregunte por cosas triviales, pero sí ante contradicciones o cambios que afectan a otros compañeros |

## 3. Problemas detectados en la primera versión

1. **El material docente no llegaba al resto del equipo:** `docs/docentes/` está excluido de git (y así debe seguir, porque el repo es público), pero las skills enlazaban a esos archivos. → Se añadieron instrucciones para cuando falta el material.
2. **Datos que caducan dentro de las skills** (versiones de Java, Spring Boot o Angular). → Ahora solo están en `docs/claude/repositorio.md`, y hay una skill que los actualiza.
3. **No había indicación de argumentos.** → Se añadieron `argument-hint` y `$ARGUMENTS`.
4. **La revisión de PR no era independiente de verdad.** → Ahora `revisar-pr` se ejecuta aislada (`context: fork`) y sin herramientas de edición.
5. **No explicaba cómo exportar la conversación** para la carpeta `ia/`. → Nueva guía `exportar-ia.md`.
6. **Faltaban skills:** preparar la PR, defender el código, preparar la entrega v1.0 y actualizar el contexto.
7. **No había protecciones técnicas,** solo instrucciones de texto. → `.claude/settings.json` y `.codex/rules/`.
8. **Errata** («publes») y documentos demasiado densos. → Listas de comprobación en archivos aparte.

## 4. Resultado

- `AGENTS.md`: reglas comunes que lee Codex; `CLAUDE.md` las importa con `@AGENTS.md`.
- 10 skills en `.claude/skills/` y su versión para Codex en `.agents/skills/`, generada por un script.
- `docs/claude/protocolo-dudas.md`: cómo pregunta la IA (2–4 opciones, la recomendada primero).
- `docs/claude/decisiones.md`: decisiones del equipo (D-01…D-08) y pendientes (P-01…P-06).
- `docs/claude/herramientas/`: el generador de la versión Codex y un validador del paquete.
- `docs/claude/GUIA_USO_SKILLS.md`: guía para el equipo.

## 5. Cómo se comprobó

- El validador (`validar_paquete.py`) da **0 errores**. Revisa el frontmatter, la sincronización Claude/Codex, los enlaces, que no haya datos fechados ni secretos y el tamaño de `AGENTS.md`.
- Se probó que el validador **sí detecta errores**: se introdujo uno a propósito en una copia y lo encontró.
- El commit solo incluye `docs/docentes/.gitignore` de la carpeta docente: no se ha subido material de los profesores.

**Pendiente:** probar las skills dentro de Claude Code y de Codex, y comprobar las reglas de Codex con `codex execpolicy check`.

## 6. Lo que debo saber explicar

- **CLAUDE.md frente a AGENTS.md:** cada herramienta lee su archivo. Codex lee `AGENTS.md` y `CLAUDE.md` lo importa, así que las reglas se escriben una sola vez.
- **Una skill** es una carpeta con un `SKILL.md`. La `description` le dice a la IA cuándo usarla; `disable-model-invocation: true` hace que solo se ejecute si la escribe una persona.
- **`context: fork` en `revisar-pr`:** la revisión se hace en un subagente sin el historial de la conversación, para que no herede las suposiciones de quien escribió el código.
- **Las reglas `deny` no son una barrera total:** comparan el texto del comando, y una variante puede colarse. La protección real es la protección de ramas de GitHub.
- **Por qué no se sube el material docente:** el repositorio es público y contiene exámenes y documentos de los profesores.

## 7. Reflexión

La IA fue más útil cuando le pedí primero que **revisara** y no que implementara directamente: encontró problemas que yo no había visto, como el material docente ausente para los compañeros o las versiones que iban a caducar. Las preguntas de opción múltiple me obligaron a tomar las decisiones importantes yo y no dejarlas en manos de la IA.

También comprobé que hay que revisar lo que genera: no todo se verificó en la sesión, y queda pendiente probar las skills en uso real con el equipo.
