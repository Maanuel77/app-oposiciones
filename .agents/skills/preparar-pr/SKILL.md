---
name: preparar-pr
description: "Prepara la pull request de una issue de App de Oposiciones: comprueba rama, base develop, commits, exportación de IA y verificación, y redacta la descripción con la plantilla del repositorio. Úsala cuando la funcionalidad esté terminada y verificada. No publica la PR salvo petición expresa."
---
<!-- Generado desde .claude/skills/preparar-pr/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

# Preparar una PR

Entrada: el texto que acompaña a `$preparar-pr` (formato: `<nº issue>`).

## Comprobaciones previas

Haz una tabla con OK / FALTA:

1. **Rama:** no es `main` ni `develop` (`git branch --show-current`). El nombre sigue la issue.
2. **Al día con develop:** `git fetch origin` y `git log --oneline HEAD..origin/develop`. Si hay commits nuevos en `develop`, recomienda integrarlos (merge o rebase, según prefiera el equipo: pregunta si no consta) y volver a verificar.
3. **Cambios:** `git status` limpio o con todo commiteado. Lista los commits de la rama (`git log --oneline origin/develop..HEAD`) y los archivos tocados (`git diff --stat origin/develop...HEAD`).
4. **Archivos de otros:** si el diff toca áreas de otro integrante según `docs/ARQUITECTURA_Y_REPARTO.md`, señálalo para mencionarlo en la PR.
5. **Verificación:** existe un resultado de `verificar-funcionalidad` en esta sesión o en la issue. Si no, recomienda ejecutarla antes.
6. **Evidencia de IA:** si se usó IA, hay un archivo en `ia/<integrante>/` para esta issue (`git diff --name-only origin/develop...HEAD -- ia/`). Si falta, indica el paso de `registrar-uso-ia`.
7. **Secretos:** el diff no contiene tokens, contraseñas ni `.env`.

Si algo está en FALTA, dilo claramente y pregunta si prefieres resolverlo antes o preparar igualmente el borrador, marcando lo pendiente ([protocolo de dudas](../../../docs/claude/protocolo-dudas.md)).

## Descripción

Rellena **la plantilla real** `.github/PULL_REQUEST_TEMPLATE.md` (léela; no la reinventes):

- **Descripción:** qué cambia y por qué, en 3–6 líneas, con `Closes #NN`.
- **Contrato** expuesto o consumido (endpoint, DTO), si aplica.
- **Checklist:** marca `[x]` solo lo comprobado de verdad, y deja `[ ]` lo que no aplica o no se ha comprobado, explicando el motivo al lado. No marques casillas por defecto.
- **Cómo probarlo:** los pasos y comandos que usaron los revisores.
- **Pendiente / decisiones:** lo que queda fuera y las decisiones tomadas (D-…).
- **Evidencia IA:** ruta del archivo.

## Entrega

El título propuesto (`[#NN] …`) y el cuerpo en Markdown listo para pegar. Crear la PR (`gh pr create --base develop --title … --body-file …`) o hacer push **solo si el usuario lo pide expresamente** en este momento. Recuerda que hacen falta dos compañeros revisores; sugiere a quiénes según el área tocada.
