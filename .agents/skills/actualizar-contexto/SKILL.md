---
name: actualizar-contexto
description: "Refresca la fotografía del proyecto en docs/claude/: repositorio.md (versiones, dependencias, estructura, commits), backlog.json (issues) y el estado de decisiones.md, a partir de develop y GitHub. Úsala cuando develop haya avanzado o los datos fechados no coincidan."
---
<!-- Generado desde .claude/skills/actualizar-contexto/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

> **Codex:** skill de invocación manual (`$actualizar-contexto`). No la ejecutes por iniciativa propia.

# Actualizar el contexto del paquete

Entrada: el texto que acompaña a `$actualizar-contexto` (formato: `[repositorio | backlog | decisiones | todo]`) (por defecto, `todo`). Trabaja en una rama de documentación creada desde `develop` (por ejemplo, `docs/actualizar-contexto-AAAA-MM-DD`); si estás en `main` o `develop`, propón crearla antes.

## repositorio.md

1. `git fetch origin` y el SHA corto de `origin/develop` y `origin/main`.
2. Lee de `origin/develop` (`git show origin/develop:<ruta>`): `backend/pom.xml` (Java, Spring Boot, dependencias), `application*.yml` (perfiles, `open-in-view`, propiedades de Hibernate, variables de prod), `frontend/package.json` (Angular, librerías de UI y gráficos, scripts) y `angular.json` (configuraciones y reemplazos).
3. Recorre la estructura real de paquetes y carpetas (`git ls-tree -r --name-only origin/develop`) y compárala con `docs/ARQUITECTURA_Y_REPARTO.md`.
4. Actualiza **solo los datos fechados**: la cabecera (fecha y SHA), la tabla de stack y comandos, la estructura y las diferencias pendientes. Conserva las explicaciones que siguen siendo válidas.

## backlog.json

5. `gh issue list --state all --limit 100 --json number,title,state,assignees,labels,updatedAt,url,body` y conserva la estructura actual del JSON (`retrieved_on`, `develop_commit`, `issues`). No mezcles PR con issues.

## decisiones.md

6. Busca en los comentarios de issues y PR recientes decisiones nuevas o que resuelven una pendiente (P-…). **No las añadas tú solo:** preséntalas como propuesta y pregunta con el [protocolo de dudas](../../../docs/claude/protocolo-dudas.md) cuáles se registran.

## Comprobación y entrega

7. Comprueba que los enlaces relativos de `docs/claude/` siguen resolviendo. Si existe `docs/claude/herramientas/validar_paquete.py`, ejecútalo con `python -I`.
8. Muestra el diff de los cambios con un resumen: qué ha cambiado en el proyecto desde la última fotografía (dependencias nuevas, issues cerradas, estructura) y si alguna skill o regla de `AGENTS.md` ha quedado desfasada. En ese caso, propón el cambio, pero no edites las skills sin confirmación.

No hagas commit ni push salvo que se pida. Si hay skills de Codex generadas, recuerda regenerarlas (ver la [guía](../../../docs/claude/GUIA_USO_SKILLS.md)).
