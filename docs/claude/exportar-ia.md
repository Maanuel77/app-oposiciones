# Exportar una sesión de IA para `ia/`

Requisito R-IA: si se usa IA, se entrega la **conversación real completa** de cada tarea en `ia/<integrante>/<tarea>_<fecha>.md` o `.pdf`. El agente no puede exportar su propia conversación: la exportación la hace la persona, y después `registrar-uso-ia` la revisa.

## Nombre del archivo

`ia/<integrante>/issue-<NN>_<tema-corto>_<AAAA-MM-DD>.md` — fecha en Europe/Madrid. Ejemplo: `ia/manuel/issue-17_motor-correccion_2026-12-18.md`. Si hay varias sesiones de la misma tarea: `_parte1`, `_parte2`…

Integrantes: `javier`, `daniel`, `miguel_angel`, `manuel`.

## Claude Code (terminal o extensión del IDE)

Al terminar la tarea, en la misma sesión:

```text
/export ia/manuel/issue-17_motor-correccion_2026-12-18.md
```

- Con nombre de archivo lo guarda directamente (en versiones recientes no sobrescribe un archivo existente: usa otro sufijo).
- Sin nombre abre un diálogo para copiarlo al portapapeles o guardarlo.
- Exporta texto plano con toda la conversación de la sesión.

Después: `/registrar-uso-ia 17 manuel`.

## Claude (app de escritorio o web)

Usa la opción de exportar/compartir/copiar conversación que ofrezca la aplicación, o copia la conversación completa y pégala en el archivo `.md`. También vale imprimir a PDF. Lo importante es que estén **todos** los mensajes de la tarea, no solo el último.

## Codex (CLI, IDE o app)

En la documentación oficial consultada el 16/12/2026 **no hay un comando de exportación** equivalente a `/export`. Opciones:

1. Copiar la conversación completa desde la interfaz y pegarla en el `.md`.
2. Imprimir/guardar como PDF la conversación si usas la app o la web.
3. El historial se guarda en `~/.codex/` (por ejemplo `history.jsonl`; con `history.persistence = "save-all"`, que es el valor por defecto). Es un archivo técnico que mezcla sesiones: si lo usas, extrae solo los mensajes de esta tarea y revisa que no incluya secretos ni conversaciones personales.

Comprueba la documentación actual de Codex por si ya existe una exportación directa.

## Antes de añadirlo a la PR

- Están todos los mensajes de la tarea (no un resumen).
- Se han ocultado tokens, contraseñas, `JWT_SECRET`, cadenas de conexión, indicando `[OCULTO: motivo]`.
- No hay conversaciones personales ajenas a la tarea.
- `registrar-uso-ia` ha revisado el archivo y lo ha marcado como completo.
