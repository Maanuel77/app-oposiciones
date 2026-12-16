---
name: planificar-issue
description: "Planifica una issue de App de Oposiciones antes de programar: requisitos docentes, alcance vertical, contrato API, dependencias, pruebas de aceptación y decisiones pendientes (preguntadas con opción múltiple). Úsala al empezar una issue, cuando el alcance no esté claro o cuando dos issues se contradigan."
---
<!-- Generado desde .claude/skills/planificar-issue/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

# Planificar una issue

Entrada: el texto que acompaña a `$planificar-issue` (formato: `<nº issue | URL | descripción>`). Sin número ni enlace, busca la issue en GitHub (o en [backlog.json](../../../docs/claude/backlog.json) si no hay acceso) y confirma cuál es antes de seguir.

## Pasos

1. **Lee el estado real.** La issue completa con comentarios (`gh issue view <nº> --comments`), las issues relacionadas y lo que ya existe en `develop` y en la rama de trabajo. Una casilla marcada en la issue no demuestra que el código esté integrado: compruébalo en el código. Si no hay acceso a GitHub, dilo y usa `backlog.json` sabiendo que es una fotografía antigua.
2. **Clasifica cada condición** como docente ([requisitos.md](../../../docs/claude/requisitos.md), con su ID R-…), acuerdo del equipo ([decisiones.md](../../../docs/claude/decisiones.md), con su ID D-…) o propuesta tuya. No inventes porcentajes de nota ni criterios exclusivos de DI o PMDM sin fuente.
3. **Recorrido del usuario y capas.** Figma/UI → formulario → servicio Angular → endpoint → DTO → validación → autorización → servicio de dominio → persistencia. Para cada capa, indica el archivo o paquete según `docs/ARQUITECTURA_Y_REPARTO.md`. En tareas auxiliares, justifica las capas que no aplican.
4. **Contrato mínimo.** Método y ruta, DTO de entrada y salida (campos y validaciones), paginación, códigos HTTP, Problem Details, rol requerido y propiedad de los datos. Reutiliza contratos de otras issues. Si hay que cambiar un nombre o ruta compartidos, es una decisión: pregúntala.
5. **Dependencias.** Qué issues o compañeros bloquean o se ven afectados (por ejemplo, seguridad JWT, layout o handler de errores) y qué archivos compartidos se tocan (`data.sql`, `pom.xml`, `package.json`, rutas).
6. **Pruebas de aceptación observables.** Caso correcto, inválido, sin sesión y con rol insuficiente o de otro usuario. Si hay intentos: multirrespuesta y repetición. Si hay listados paginados: varias páginas con relaciones múltiples y el total correcto.
7. **Decisiones.** Revisa primero `decisiones.md` y la issue. Para cada duda real, pregunta según el [protocolo de dudas](../../../docs/claude/protocolo-dudas.md) con 2–4 opciones y la recomendada primero. Agrupa las preguntas en una sola tanda, después de haber reunido el contexto. Lo trivial y reversible, decídelo y anótalo como «Decisión menor».
8. **Rama.** Recomienda el nombre que sugiere la issue, creada desde `develop`, comprobando antes si ya existe en local o en remoto.

## Entrega

Un plan breve con este formato:

```markdown
## Plan issue #NN — <título>
**Objetivo:** …
**Capas y archivos:** (tabla: capa | archivo | nuevo/modificado)
**Contrato:** (método, ruta, DTOs, estados, rol)
**Dependencias:** …
**Pruebas de aceptación:** (lista comprobable)
**Decisiones:** tomadas (con su fuente) · menores · pendientes
**Rama:** feat/NN-…
```

No publiques ni modifiques la issue o el tablero salvo petición expresa. Si el usuario quiere conservar el contrato, ofrece redactar el comentario para la issue. Lee el material docente solo a través del [índice temático](../../../docs/claude/fuentes.md).
