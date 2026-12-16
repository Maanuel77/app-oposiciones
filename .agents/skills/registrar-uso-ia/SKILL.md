---
name: registrar-uso-ia
description: "Conserva en ia/<integrante>/ la exportación real de las conversaciones de IA usadas en una tarea de App de Oposiciones: comprueba que esté completa y oculta los secretos. Úsala al cerrar una sesión o al preparar una PR; un resumen no sustituye el chat completo."
---
<!-- Generado desde .claude/skills/registrar-uso-ia/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

> **Codex:** skill de invocación manual (`$registrar-uso-ia`). No la ejecutes por iniciativa propia.

# Registrar el uso de IA

Entrada: el texto que acompaña a `$registrar-uso-ia` (formato: `<nº issue> <integrante> [ruta del export]`) (issue, integrante y, opcionalmente, la ruta de un archivo ya exportado).

## Pasos

1. **Identifica la tarea y su responsable.** Carpetas válidas: `javier`, `daniel`, `miguel_angel`, `manuel`. Si falta el integrante o no coincide con ninguno, pregunta con esas cuatro opciones; nunca atribuyas una sesión a otra persona.
2. **Consigue la exportación real.** Tú no puedes exportar tu propia conversación. Si el usuario no ha dado un archivo, dale **el paso exacto** según su herramienta ([exportar-ia.md](../../../docs/claude/exportar-ia.md)) con la ruta ya calculada. En Claude Code:
   ```text
   /export ia/<integrante>/issue-<NN>_<tema>_<AAAA-MM-DD>.md
   ```
   (fecha de hoy en Europe/Madrid). Después, pide que te avise para revisarlo. No fabriques prompts, respuestas ni resultados a partir del diff.
3. **Ubicación y nombre.** El archivo final va en `ia/<integrante>/issue-<NN>_<tema>_<AAAA-MM-DD>.md` (o `.pdf`). Si ya existe uno con ese nombre, añade `_parte2`, `_parte3`… sin sobrescribir. Si el export está en otro sitio, propón moverlo.
4. **Comprueba el contenido:**
   - Contiene la conversación completa de la tarea (el inicio, las decisiones y las salidas relevantes), no solo el último mensaje.
   - No incluye conversaciones personales ajenas a la tarea.
   - Busca secretos (`token`, `password`, `secret`, `Bearer `, `jdbc:`, claves largas) y ocúltalos como `[OCULTO: tipo de secreto]`. Indica qué has ocultado y por qué; no resumas el resto.
5. **Si solo hay un resumen**, guárdalo marcado como «RESUMEN — no sustituye a la exportación» en un archivo aparte y deja la exportación como **pendiente**. No crees un archivo vacío con nombre de evidencia.
6. **Nota opcional** (`..._nota.md`): issue, herramienta, decisiones tomadas, comprobaciones reales y partes del código que el alumno debe comprender. No sustituye al export.

## Entrega

Ruta y estado: **completo**, **incompleto** (qué falta) o **pendiente** (paso exacto que debe hacer el usuario). La skill no hace commit, push ni crea la PR; recuerda incluir el archivo en el commit de la tarea.
