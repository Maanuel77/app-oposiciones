---
name: verificar-funcionalidad
description: "Comprueba una funcionalidad vertical de App de Oposiciones antes de abrir la PR: criterios de la issue, API, Angular, permisos, persistencia, entornos y evidencias reales, con una tabla de PASA/FALLA/BLOQUEADO. Úsala tras implementar o corregir una issue."
---
<!-- Generado desde .claude/skills/verificar-funcionalidad/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

# Verificar una funcionalidad

Entrada: el texto que acompaña a `$verificar-funcionalidad` (formato: `<nº issue> [solo verificar]`). Si incluye «solo verificar» (o similar), **no modifiques código**: informa de los fallos.

## Pasos

1. **Identifica qué se prueba:** issue, rama, commit (`git rev-parse --short HEAD`) y diff respecto a `develop` (`git diff develop...HEAD --stat`). Lee los [requisitos](../../../docs/claude/requisitos.md) y los comandos de [repositorio.md](../../../docs/claude/repositorio.md), y contrástalos con los manifiestos actuales.
2. **Tabla de criterios:** criterio de aceptación → comprobación → evidencia → resultado (PASA, FALLA, BLOQUEADO o NO APLICA, con motivo). Toma los criterios de la issue y del plan. No marques requisitos globales como cumplidos por una PR pequeña.
3. **Ejecuta los controles** que cubren el cambio. Anota comando, directorio y resultado. Distingue entre error del producto y falta de dependencias, servicios o credenciales. No inventes comandos de lint ni te saltes tests.
4. **Casos por tipo de cambio.** Usa la batería de [casos.md](casos.md): acciones nuevas, recursos de usuario, JPA y paginación, intentos y corrección, Angular, entornos. Comprueba el contenido real de la respuesta, no solo el código HTTP.
5. **Evidencia Figma/IA** que aplique. Que un archivo se llame «export» no demuestra que contenga la conversación completa. No generes conversaciones ficticias: pide el export real.
6. **Si encuentras fallos:** sin «solo verificar» y con un arreglo claro y dentro del alcance, corrígelo y repite solo los controles afectados. Si hay varias formas de arreglarlo con consecuencias distintas, o afecta a otro compañero, pregunta según el [protocolo de dudas](../../../docs/claude/protocolo-dudas.md).

## Entrega

```markdown
## Verificación issue #NN — rama <rama> @ <sha>
| Criterio | Comprobación | Evidencia | Resultado |
|---|---|---|---|
**Controles ejecutados:** comando → resultado
**Problemas reproducibles:** pasos, esperado y obtenido
**Pendiente / bloqueado:** qué falta y quién o qué lo desbloquea
**Conclusión:** Lista para revisión humana | No lista (motivo)
```

«Lista para revisión humana» exige que no quede ningún criterio necesario en FALLA ni sin comprobar. Nunca equivale a aprobación de compañeros, merge ni entrega. Siguiente paso habitual: `registrar-uso-ia` y `preparar-pr`.
