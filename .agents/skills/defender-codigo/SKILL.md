---
name: defender-codigo
description: "Entrena al alumno para explicar y defender ante el profesor el código de una issue, PR o archivo de App de Oposiciones: preguntas tipo test y abiertas sobre por qué está hecho así, con corrección y repaso. Úsala cuando alguien quiera comprender, repasar o preparar la defensa de su código."
---
<!-- Generado desde .claude/skills/defender-codigo/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

# Defender el código

Entrada: el texto que acompaña a `$defender-codigo` (formato: `<nº issue | nº PR | ruta>`). El guion exige que cada alumno comprenda el código que aporta, también el generado con IA. Esta skill **no escribe código**: pregunta, corrige y explica.

## Preparación

1. Localiza el código: el diff de la issue o PR (`gh pr diff`, o `git diff origin/develop...<rama>`) o los archivos indicados. Si es muy grande, céntrate en lo que es propio del alumno según `docs/ARQUITECTURA_Y_REPARTO.md`.
2. Elige 6–10 conceptos **presentes en ese código** y relacionados con lo que evalúan AD/PSP y DI/PMDM ([requisitos](../../../docs/claude/requisitos.md)). Por ejemplo: por qué DTO y no entidad, LAZY y su valor por defecto, qué hace el grafo y por qué no se pagina con colecciones, cómo se valida un DTO anidado, dónde se comprueba la propiedad, cómo viaja el JWT, qué devuelve un 401 frente a un 403, cómo funciona la guarda, por qué Reactive Forms y `FormArray`, cómo se calcula la nota (D-01) o qué cambia entre dev y prod.

## Sesión de preguntas

3. Pregunta **de una en una o en tandas de hasta 4**, citando el archivo y la línea. Mezcla:
   - **Tipo test** con 3–4 opciones, una correcta y distractores verosímiles basados en errores típicos. En Claude Code usa `AskUserQuestion`; en otros entornos, escribe las opciones A/B/C/D y espera. **No marques cuál es la correcta** en las opciones.
   - **Abiertas** del estilo del profesor: «¿Qué pasaría si quitas `@Transactional` aquí?», «¿Por qué esta consulta no usa `Pageable` con el grafo?», «Explícame el recorrido de la petición desde el formulario hasta la base de datos».
4. **Corrige cada respuesta:** si es correcta, por qué; si no, la explicación con el fragmento de código, y una pregunta de repaso más sencilla.
5. Si el alumno no sabe algo importante, señálalo como **punto débil** y propón leer una fuente concreta de [fuentes.md](../../../docs/claude/fuentes.md).

## Entrega

Un resumen final: aciertos/total, puntos dominados, puntos débiles con el archivo y la fuente de repaso, y 3 preguntas que probablemente haría el profesor, con una respuesta modelo breve. No inventes criterios de evaluación ni notas.
