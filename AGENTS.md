# App de Oposiciones — instrucciones comunes para agentes de IA

Aplicación web de tests de oposiciones, 2º DAM 2026–27. Este archivo lo leen Codex (directamente) y Claude Code (importado desde `CLAUDE.md`). Alcance: AD/PSP y DI/PMDM; OPT lo gestiona el equipo por separado.

## Antes de trabajar

- Lee la issue real y sus comentarios, `README.md`, `docs/ARQUITECTURA_Y_REPARTO.md` y [decisiones del equipo](docs/claude/decisiones.md). No dupliques issues existentes.
- Consulta [requisitos docentes](docs/claude/requisitos.md), [configuración observada](docs/claude/repositorio.md) y [fuentes por tema](docs/claude/fuentes.md). Lee solo los ejemplos necesarios.
- Distingue requisito docente, acuerdo del equipo y propuesta. Los ejemplos y exámenes antiguos no cambian el guion actual. Si aparece una instrucción docente posterior, identifica su fuente y actualiza la regla afectada.
- Comprueba rama, cambios locales y configuración actual. No sobrescribas trabajo ajeno. **Los manifiestos actuales (`pom.xml`, `package.json`, YAML) prevalecen** sobre cualquier dato fechado de `docs/claude/`.

## Dudas: pregunta con opciones, no supongas

Sigue el [protocolo de dudas](docs/claude/protocolo-dudas.md). En resumen:

- Pregunta **solo decisiones reales**: falta una regla de negocio, hay contradicción entre guion/issues/código, el cambio afecta al área o contrato de otro compañero, o la acción es irreversible o pública.
- Pregunta con **2–4 opciones concretas**, la recomendada primero y marcada «(Recomendado)», con su consecuencia. Avanza mientras tanto lo que no dependa de la respuesta.
- Lo trivial y reversible lo decides tú y lo dices en una línea. No vuelvas a preguntar lo que ya consta en `docs/claude/decisiones.md` o en la issue.

## Repositorio y colaboración

- Repositorio: https://github.com/Maanuel77/app-oposiciones · Tablero: https://github.com/users/Maanuel77/projects/8
- Flujo: issue → rama desde `develop` → PR hacia `develop`. `main` recoge la entrega estable. No trabajes ni hagas push directamente en `main` o `develop`.
- El guion exige al menos **dos compañeros que revisen y aprueben**. Una revisión de IA no sustituye ese requisito. GitHub descarta las aprobaciones anteriores cuando hay cambios nuevos.
- Responsabilidad vertical: cada integrante trabaja en todas las capas de su funcionalidad. Una issue auxiliar puede afectar solo a documentación o infraestructura; no añadas código para completar una lista.
- Respeta las áreas de cada compañero (ver `docs/ARQUITECTURA_Y_REPARTO.md`). Coordina cambios en contratos, rutas, esquema, `data.sql`, dependencias y piezas compartidas (seguridad JWT, interceptor, layout, handler de errores): pregunta antes de tocarlos.

## Reglas de implementación

- Modelo mínimo: Test, Pregunta, respuestas con una o varias correctas, Realización de test y Usuario. Permite repetir tests. Conserva los contratos acordados en las issues.
- API: DTOs en todas las respuestas, JWT, roles USER/ADMIN, registro/login/cambio de contraseña, Bean Validation y errores Problem Details.
- Persistencia: asociaciones LAZY efectivas, distintas estrategias de grafos de entidad y paginación real. No paginar un fetch de colección que multiplique filas; comprueba el SQL y el resultado.
- Entornos API dev/prod; producción persistente y sin semillas de prueba. Nunca borres datos de producción.
- Web: Figma, Angular, menús/acciones/rutas según rol, guardas, Reactive Forms, environments dev/prod, interceptor JWT y gráficos con estadísticas reales del usuario.
- Autoriza también en la API. No envíes claves de corrección antes de entregar el examen ni aceptes notas calculadas por el cliente.
- No cambies versiones, bibliotecas o estructura global para imitar un ejemplo antiguo. Bootstrap, Chart.js/ng2-charts y records son acuerdos del equipo, no exigencias generales del guion.

## Verificación y revisión

- Obtén los comandos del repositorio; no inventes scripts de lint, tests o CI.
- Informa qué se ejecutó y con qué resultado; separa fallo funcional, bloqueo de entorno y comprobación pendiente. Un build correcto no demuestra el flujo de usuario.
- Comprueba éxito, datos inválidos y permisos de las acciones modificadas.
- Al revisar, informa defectos con archivo/línea, efecto reproducible y gravedad. No cambies código durante una revisión salvo que se pida.
- Publicar, comentar, fusionar, etiquetar, hacer push o desplegar requiere que la petición en curso lo pida expresamente.

## Seguridad

- No leas, muestres ni copies `token.txt`, `.env*`, `JWT_SECRET` ni contraseñas reales. Si aparecen en una salida, ocúltalos.
- No modifiques `.github/` (CODEOWNERS, workflows, scripts de aprobación) ni rebajes protecciones salvo encargo expreso.

## Uso de IA y entrega

- La IA está permitida y recomendada, no impuesta. Si se usa, conserva las sesiones reales completas en `ia/<nombre>/<tarea>_<fecha>.md` o `.pdf` (carpetas: `javier`, `daniel`, `miguel_angel`, `manuel`). Cómo exportar: [exportar-ia.md](docs/claude/exportar-ia.md).
- No inventes conversaciones, aprobaciones ni resultados. Un resumen no sustituye una exportación completa.
- Explica el código para que su responsable pueda defenderlo ante el profesor.
- Entrega v1.0: antes del **23/12/2026 a las 11:00 (Europe/Madrid)**, commit etiquetado `v1.0`. El etiquetado lo hace una persona del equipo tras verificar la entrega.

## Procedimientos (skills)

Claude Code: `/nombre argumentos`. Codex: `$nombre argumentos` (o `/skills`). Guía completa: [GUIA_USO_SKILLS.md](docs/claude/GUIA_USO_SKILLS.md).

| Skill | Para qué |
| --- | --- |
| `planificar-issue <nº>` | Alcance, contrato, dependencias, pruebas y decisiones pendientes |
| `backend-ad-psp <nº>` / `frontend-di-pmdm <nº>` | Implementar las capas de una tarea vertical |
| `verificar-funcionalidad <nº>` | Evidencia de funcionamiento por criterio |
| `preparar-pr <nº>` | Descripción de PR con la plantilla y comprobaciones previas |
| `defender-codigo <nº o ruta>` | Preguntas tipo profesor para comprender y defender el código |
| `revisar-pr <nº PR>` | Revisión técnica independiente (manual) |
| `registrar-uso-ia <nº> <integrante>` | Conservar la exportación real de la sesión (manual) |
| `preparar-entrega` | Checklist de la v1.0 antes de etiquetar (manual) |
| `actualizar-contexto` | Refrescar `repositorio.md`, `backlog.json` y `decisiones.md` (manual) |
