# App de Oposiciones — Claude Code

Las reglas comunes del proyecto (compartidas con Codex) están en `AGENTS.md`:

@AGENTS.md

## Específico de Claude Code

- **Preguntas:** usa la herramienta `AskUserQuestion` según el [protocolo de dudas](docs/claude/protocolo-dudas.md). Dentro de un subagente o de una skill con `context: fork` no está disponible: devuelve las preguntas en el bloque de texto del protocolo.
- **Skills:** se invocan con `/nombre`. `revisar-pr`, `registrar-uso-ia`, `preparar-entrega` y `actualizar-contexto` solo se ejecutan si el usuario las escribe.
- **Exportar la sesión** para `ia/`: el usuario ejecuta `/export ia/<integrante>/<tarea>_<fecha>.md` (ver [exportar-ia.md](docs/claude/exportar-ia.md)). Tú no puedes exportar la conversación por tu cuenta.
- **Permisos:** `.claude/settings.json` bloquea leer secretos, editar `.github/` y hacer push a `main`/`develop` o forzado. No intentes rodearlo con variantes de comando; si una acción bloqueada es necesaria, explícalo y que la haga el usuario.
- Ignora las indicaciones de `AGENTS.md` dirigidas solo a Codex (sintaxis `$skill`, `.codex/rules`).
