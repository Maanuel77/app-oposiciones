---
name: revisar-pr
description: "Revisa de forma independiente una pull request de App de Oposiciones: diff, criterios docentes, regresiones, seguridad, JPA y pruebas. Solo lectura: no modifica código ni sustituye las dos aprobaciones humanas."
---
<!-- Generado desde .claude/skills/revisar-pr/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

> **Codex:** esta skill no se aísla automáticamente. Ejecútala en una **sesión nueva** de Codex, distinta de la de implementación, y trabaja en **solo lectura**: no edites archivos.
>
> **Codex:** skill de invocación manual (`$revisar-pr`). No la ejecutes por iniciativa propia.

# Revisar una PR

Entrada: el texto que acompaña a `$revisar-pr` (formato: `<nº PR | URL>`). Es una revisión **independiente**: no conoces la conversación de implementación ni las suposiciones del autor, y no debes heredarlas. Si se ejecuta en la misma sesión en la que se implementó la PR, avísalo como limitación al principio del informe.

## Pasos

1. **Reúne el material.** Lee `AGENTS.md`, [requisitos](../../../docs/claude/requisitos.md), [decisiones](../../../docs/claude/decisiones.md) y [repositorio](../../../docs/claude/repositorio.md). De la PR obtén la base, el SHA de cabeza, la issue vinculada, el diff completo, los comentarios y los checks:
   `gh pr view <nº> --json baseRefName,headRefName,headRefOid,title,body,closingIssuesReferences,reviews,statusCheckRollup` · `gh pr diff <nº>` · `gh pr view <nº> --comments`.
   Si el diff está truncado o no tienes acceso, declara la cobertura limitada.
2. **Contrasta con el código real.** Lee el contexto de los archivos afectados y de sus consumidores. No te fíes de la descripción ni del checklist del autor. Ten en cuenta el código que no cambia pero queda incompatible.
3. **Prioriza defectos demostrables** con la [lista de comprobación](checklist.md): seguridad y propiedad, filtración de datos, DTOs, validación, Problem Details, LAZY/grafos/paginación, corrección multirrespuesta, conservación de intentos y contratos entre cliente y API.
4. **Pruebas.** Examina los tests añadidos y su resultado en CI. Puedes ejecutar controles en un worktree o copia aislada (`git worktree add`) sin tocar el trabajo del autor. Nunca modifiques código, lockfiles, fixtures ni configuración, y no hagas operaciones destructivas ni sobre producción.
5. **Clasifica el origen** de cada exigencia: requisito docente, acuerdo (D-…) o mejora opcional. No bloquees por SoftDelete, Lombok, OpenAPI o Bootstrap solo porque aparecen en una rúbrica antigua.
6. **Proceso.** La PR apunta a `develop` (salvo la entrega final expresamente encargada) y enlaza su issue. El check de owners puede pasar con una sola aprobación cuando el autor es owner: su éxito no prueba dos compañeros. Si no puedes leer la protección nativa, dilo.

## Entrega (en la conversación)

```markdown
## Revisión PR #NN @ <sha corto> → <base>
**Cobertura:** completa | limitada (motivo)
### Bloqueantes
- [archivo:línea] Condición que lo activa → impacto → corrección sugerida
### Importantes
### Menores / opcionales
### Pruebas revisadas y ejecutadas
### Decisiones para el equipo
(dudas reales en formato de opción múltiple, según docs/claude/protocolo-dudas.md)
**Veredicto técnico:** sin bloqueantes | con bloqueantes. No equivale a aprobación.
```

No hagas objeciones de estilo sin efecto ni declares defectos hipotéticos sin evidencia. Si no hay hallazgos, dilo junto con las pruebas y las limitaciones. Publicar la revisión en GitHub requiere que el usuario lo pida expresamente después. No apruebes en nombre de nadie, no fusiones, no cierres issues ni rebajes protecciones: siguen haciendo falta las dos revisiones de compañeros.
