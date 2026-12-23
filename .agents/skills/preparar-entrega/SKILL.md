---
name: preparar-entrega
description: "Comprueba que App de Oposiciones está lista para la entrega v1.0 (antes del 23/12/2026 a las 11:00, Europe/Madrid): requisitos del guion, issues, PR, evidencias de IA, builds y entornos. Prepara los comandos de merge y etiqueta, pero no los ejecuta."
---
<!-- Generado desde .claude/skills/preparar-entrega/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

> **Codex:** skill de invocación manual (`$preparar-entrega`). No la ejecutes por iniciativa propia.

# Preparar la entrega v1.0

Entrada: el texto que acompaña a `$preparar-entrega` (formato: `[solo informe]`). Esta skill **informa y prepara**; no fusiona, no etiqueta y no hace push. Esas acciones las hace una persona del equipo.

## 1. Plazo

Calcula el tiempo restante hasta el **23/12/2026 a las 11:00 (Europe/Madrid)** con la fecha actual del sistema. Si quedan menos de 24 h, prioriza en el informe lo bloqueante.

## 2. Estado del repositorio

- `git fetch origin`. Commits de `develop` que no están en `main` (`git log --oneline origin/main..origin/develop`).
- PR abiertas hacia `develop` (`gh pr list --base develop`) y su estado de revisión.
- Issues abiertas #1–#20 (`gh issue list --state open`) y si su trabajo está integrado en `develop` (contrastándolo con el código, no solo con las casillas).

## 3. Matriz de requisitos del guion

Para cada requisito de [requisitos.md](../../../docs/claude/requisitos.md) (R-DOM … R-ENT): evidencia en `develop` (archivo, endpoint o pantalla) → CUMPLE / PARCIAL / FALTA / NO COMPROBADO. Comprueba el código y el comportamiento; no te fíes de los nombres de las anotaciones.

## 4. Controles sobre `develop` (en un worktree aislado)

`git worktree add ../entrega-check origin/develop`, y en él:
- `backend/`: `mvnw.cmd verify` (o `./mvnw verify`).
- `frontend/`: `npm ci`, `npm run build` y `npm test -- --watch=false`.
- Si es posible, arranque prod con una base PostgreSQL aislada y vacía: sin semillas y con persistencia tras reiniciar.

Distingue fallo del producto y bloqueo de entorno. Al terminar, `git worktree remove ../entrega-check`.

## 5. Evidencias

- `ia/<integrante>/`: al menos un export por tarea en la que se usó IA, para cada uno de los cuatro integrantes. Señala carpetas vacías o archivos sospechosos de estar incompletos (muy cortos o solo con un resumen).
- Figma, diagrama E-R y colección de Postman/Bruno en `docs/`, según el README.
- README actualizado (arranque, entornos, variables de prod).

## 6. Informe y comandos preparados

```markdown
## Estado entrega v1.0 — <fecha y hora> (quedan <h> h)
**Bloqueante:** …
**Requisitos:** (tabla R-… | estado | evidencia)
**Controles:** …
**Evidencias IA/Figma:** …
**Recomendación:** listo para etiquetar | no listo (qué falta y quién)
```

Si está listo, muestra **sin ejecutarlos** los pasos para la persona responsable:

```bash
# PR develop → main con dos aprobaciones de compañeros; tras el merge:
git checkout main && git pull
git tag -a v1.0 -m "Entrega v1.0 proyecto interdisciplinar"
git push origin v1.0
```

Si hay decisiones (por ejemplo, entregar con una funcionalidad parcial o retirarla), pregúntalas con el [protocolo de dudas](../../../docs/claude/protocolo-dudas.md).
