# Protocolo de dudas: preguntas de opción múltiple

Decisión del equipo (16/12/2026): cuando el agente tenga una duda **real**, la plantea como pregunta de opción múltiple y el equipo decide. Lo trivial lo decide el agente y lo dice.

## 1. ¿Es una duda que hay que preguntar?

Antes de preguntar, busca la respuesta en este orden: la issue y sus comentarios → [decisiones.md](decisiones.md) → [requisitos.md](requisitos.md) → código actual de `develop`. Si ya está decidido, aplícalo y cita dónde consta.

**Pregunta** si se da alguna de estas condiciones:

| Tipo | Ejemplo |
| --- | --- |
| Falta una regla de negocio | ¿Qué nota obtiene un test cuyas preguntas suman 0 puntos? |
| Contradicción entre fuentes | La issue #11 permite al creador editar y la #13 solo a ADMIN. |
| Afecta a otro compañero | Cambiar un DTO que consume otra pantalla, `data.sql`, seguridad, layout, dependencias. |
| Varias soluciones con consecuencias distintas | Paginar IDs + segunda consulta frente a proyección DTO. |
| Acción irreversible o pública | Borrar datos, publicar en GitHub, cambiar una protección, etiquetar. |
| Alcance dudoso | Algo útil pero que no pide la issue. |

**No preguntes** (decide, y dilo en una línea con «Decisión menor: …»): nombres internos, orden de métodos, mensajes de error concretos, estilos dentro del UI Kit, qué ejemplo docente leer, refactors locales reversibles dentro de tu área.

## 2. Formato de la pregunta

- 1–4 preguntas por tanda; cada una con **2–4 opciones** mutuamente excluyentes (o `multiSelect` si se pueden combinar).
- La opción recomendada va **primero** y termina en «(Recomendado)».
- Cada opción explica en una frase su consecuencia (qué cambia, a quién afecta, coste).
- La pregunta se entiende sola: nombra la issue, el archivo o el endpoint del que hablas.
- Indica el origen de cada opción si importa: guion, acuerdo, propuesta de la IA.
- No añadas una opción «Otro»: el usuario siempre puede escribir su propia respuesta.

### Claude Code

Usa la herramienta `AskUserQuestion` (encabezado de máx. 12 caracteres, 1–4 preguntas, 2–4 opciones).

### Codex, subagentes o cuando no haya herramienta de preguntas

Escribe este bloque, **detén la parte que depende de la respuesta** y espera:

```text
❓ DECISIÓN NECESARIA — <tema corto> (issue #NN)
Contexto: <1–2 frases: qué has encontrado y por qué importa>

  A) <opción> (Recomendado) — <consecuencia>
  B) <opción> — <consecuencia>
  C) <opción> — <consecuencia>

Responde con la letra (o escribe otra alternativa).
Mientras tanto avanzo con: <lo que no depende de esto | nada>.
```

En una revisión aislada (p. ej. `revisar-pr`) no hay usuario al que esperar: incluye las preguntas al final del informe en ese mismo formato, en la sección «Decisiones para el equipo».

## 3. Después de la respuesta

1. Aplica la decisión y menciónala en el resumen final.
2. Si afecta a más de una issue o a otro compañero, propón registrarla en [decisiones.md](decisiones.md) (fecha, decisión, quién decidió, issues afectadas) y/o como comentario en la issue. No publiques el comentario sin que te lo pidan.
3. No vuelvas a preguntar lo mismo en la misma tarea.

## 4. Lo que nunca hace el agente aunque la respuesta parezca obvia

Aprobar PR por otros, fusionar, etiquetar `v1.0`, hacer push a `main`/`develop`, desactivar protecciones, borrar datos de producción, inventar conversaciones de IA o resultados.
