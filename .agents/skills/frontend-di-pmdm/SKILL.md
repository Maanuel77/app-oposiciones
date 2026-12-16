---
name: frontend-di-pmdm
description: "Implementa interfaces Angular de App de Oposiciones: Figma, Reactive Forms, rutas y acciones por rol, guardas, interceptor JWT, servicios API y gráficos de estadísticas. Úsala en el trabajo web de DI/PMDM y en su integración con el backend."
---
<!-- Generado desde .claude/skills/frontend-di-pmdm/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

# Implementar frontend DI/PMDM

Entrada: el texto que acompaña a `$frontend-di-pmdm` (formato: `<nº issue> [alcance concreto]`). Si no hay plan previo de esta issue en la conversación, haz primero un plan breve como en `planificar-issue`.

## Antes de escribir código

1. Lee la issue, `AGENTS.md`, [requisitos](../../../docs/claude/requisitos.md), [decisiones](../../../docs/claude/decisiones.md) y [repositorio](../../../docs/claude/repositorio.md). El guion agrupa el cliente web: no inventes un reparto de notas entre DI y PMDM. OPT queda fuera.
2. Revisa el Figma y el UI Kit de la tarea. Si solo hay un enlace o un PDF, comprueba qué puedes consultar. No afirmes haber actualizado Figma si no lo has hecho. Guarda la evidencia en `docs/` según la issue.
3. Lee `package.json`, el lockfile, `angular.json`, las rutas y los providers. **La versión instalada de Angular manda** (standalone, `inject()`, guardas funcionales, señales…): los ejemplos docentes usan versiones distintas. No migres la app ni instales paquetes duplicados para copiar un ejemplo. Añadir una dependencia nueva es una decisión compartida: pregunta.
4. Sigue las carpetas de `docs/ARQUITECTURA_Y_REPARTO.md`. Usa los servicios compartidos: hay **un** interceptor JWT, **una** autenticación (Javier) y **un** layout (Daniel). No crees otros. Si te falta algo en una pieza compartida, pregunta o coordina.

## Reglas

5. **Contrato.** Confirma los DTOs, rutas, paginación y errores de la API (en el código del backend o en el contrato de la issue) antes de integrar. Los mocks temporales se marcan como tales y no cuentan como integración terminada.
6. **Formularios** con Reactive Forms, con `FormArray` para opciones dinámicas (D-04). Errores por campo y mensajes de Problem Details de la API. En el examen, radio para respuesta única y checkbox para múltiple; el cliente nunca recibe las soluciones antes de entregar (D-03).
7. **Rutas por rol** mediante guardas compatibles con la versión instalada, y menús y acciones visibles según el rol. La API sigue siendo quien autoriza. Prueba la URL directa, la sesión inexistente o caducada y el rol insuficiente, no solo la navegación por el menú.
8. **JWT.** Interceptor compartido solo para las URLs de la API. 401 sin bucles (cerrar sesión o redirigir al login) y 403 como falta de permiso. Nunca añadas el token a destinos externos ni pongas secretos en los environments.
9. **Entornos.** `environment.ts` y `environment.prod.ts` con sus reemplazos en `angular.json`. No escribas la URL de la API dentro de los componentes.
10. **Estadísticas** con la librería acordada (D-05). Comprueba en `package.json` si ya está instalada y es compatible: si no, la instalación la decide la issue #4 o el equipo. Datos reales del usuario autenticado, sin mezclar usuarios. Estados de cero intentos, carga y error.
11. **Controles.** Desde `frontend/`: `npm run build`, `npm test -- --watch=false` y build de desarrollo si cambiaste environments. Si hay navegador disponible, prueba la interacción real: validación, envío, estados vacío/carga/error y respuesta de la API. Un build correcto o una captura con mocks no demuestran la integración.

## Dudas

Aplica el [protocolo de dudas](../../../docs/claude/protocolo-dudas.md). Pregunta antes de tocar piezas compartidas, añadir dependencias o apartarte del Figma acordado. Los detalles visuales menores dentro del UI Kit, decídelos tú.

## Entrega

Pantallas y contratos afectados, controles ejecutados con su resultado, lo que falte del backend o de Figma, y **para defender**: 3–5 puntos clave (guardas, interceptor, validación del formulario, de dónde salen los datos del gráfico). Usa las [fuentes por tema](../../../docs/claude/fuentes.md) de forma selectiva; jQuery y Flutter son contexto del curso, no la tecnología de la v1.0.
