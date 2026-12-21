# Planificar issue \#16 de GitHub

> Lee primero \`AGENTS.md\` y \`.codex/rules/app-oposiciones.rules\` para aplicar todas las convenciones del proyecto.\
> \
> Vamos a trabajar en la issue \*\*#16\*\* de GitHub. Sigue estrictamente este flujo usando las skills del repositorio:\
> \
> 1\. \*\*Planificación (\`[$planificar-issue](.//.agents/skills/planificar-issue/SKILL.md)\`):\*\*\
> &#x20;  \- Accede a la issue \*\*#16\*\* (usando  tu integración con GitHub) y lee su descripción y criterios de aceptación.\
> &#x20;  \- Usa \`[$planificar-issue](.//.agents/skills/planificar-issue/SKILL.md)\` para analizar los archivos afectados y muéstrame el plan de implementación y la rama de Git que debemos crear/usar \*\*antes\*\* de modificar ningún archivo. Espera mi confirmación.\
> \
> 2\. \*\*Implementación (\`[$backend-ad-psp](.//.agents/skills/backend-ad-psp/SKILL.md)\` / \`[$frontend-di-pmdm](.//.agents/skills/frontend-di-pmdm/SKILL.md)\`):\*\*\
> &#x20;  \- Una vez confirme el plan, desarrolla la funcionalidad aplicando \`[$backend-ad-psp](.//.agents/skills/backend-ad-psp/SKILL.md)\` (incluyendo las reglas de \`trampas-jpa.md\`) si afecta al backend en Spring Boot, o \`[$frontend-di-pmdm](.//.agents/skills/frontend-di-pmdm/SKILL.md)\` si afecta al frontend.\
> \
> 3\. \*\*Verificación y cierre (\`[$verificar-funcionalidad](.//.agents/skills/verificar-funcionalidad/SKILL.md)\`, \`[$registrar-uso-ia](.//.agents/skills/registrar-uso-ia/SKILL.md)\`, \`[$preparar-pr](.//.agents/skills/preparar-pr/SKILL.md)\`):\*\*\
> &#x20;  \- Al terminar el código, ejecuta \`[$verificar-funcionalidad](.//.agents/skills/verificar-funcionalidad/SKILL.md)\` para validar los casos de prueba.\
> &#x20;  \- Prepara el registro con \`[$registrar-uso-ia](.//.agents/skills/registrar-uso-ia/SKILL.md)\` y déjame listo el resumen para la Pull Request con \`[$preparar-pr](.//.agents/skills/preparar-pr/SKILL.md)\`.

<details><summary>1 previous message</summary>

> Aplicaré `planificar-issue` para la primera fase. Leeré las instrucciones y la issue real, comprobaré la rama y el código existente, y te presentaré el plan antes de modificar archivos.
</details>

## Plan issue [#16](https://github.com/Maanuel77/app-oposiciones/issues/16) — Precisión global

**Objetivo**  
Mostrar la precisión del usuario mediante un gráfico Doughnut con aciertos, fallos y blancos, incluyendo la comparación entre preguntas simples y múltiples.

### Archivos previstos

| Capa | Archivo | Acción |
|---|---|---|
| API | `stats/AccuracyStatsController.java` | Nuevo |
| Servicio | `stats/AccuracyStatsService.java` | Nuevo |
| Consulta | `stats/AccuracyStatsRepository.java` | Nuevo |
| DTO | `stats/dto/AccuracyBreakdownDto.java` | Nuevo |
| Angular | `features/stats/components/accuracy-doughnut-chart/` | Nuevo |
| Angular | `features/stats/services/accuracy-stats.service.ts` | Nuevo |
| Angular | `features/stats/models/accuracy-stats.model.ts` | Nuevo |
| Pruebas | Tests de consulta, servicio, controlador y componente | Nuevos |

### Contrato propuesto

`GET /api/stats/accuracy`

Respuesta `200` de ejemplo

```json
{
  "total": 100,
  "aciertos": 78,
  "fallos": 16,
  "blancos": 6,
  "porcentajeAciertos": 78,
  "porcentajeFallos": 16,
  "porcentajeBlancos": 6,
  "simples": {
    "total": 60,
    "aciertos": 48,
    "precision": 80
  },
  "multiples": {
    "total": 40,
    "aciertos": 30,
    "precision": 75
  }
}
```

- Datos del usuario autenticado.
- Consulta JPQL sobre realizaciones y respuestas registradas.
- Blanco cuando no hay opciones seleccionadas.
- Pregunta múltiple cuando tiene varias opciones correctas, siguiendo `QuestionService`.
- Sin intentos, recuentos y porcentajes a cero.

### Implementación

1. Crear las consultas agregadas evitando duplicar preguntas multirrespuesta.
2. Incorporar el servicio, DTOs `record` y controlador independiente.
3. Crear el componente Angular con `Chart.js` y `ng2-charts`.
4. Mostrar leyenda, porcentajes, comparativa y estados de carga, error y ausencia de datos.
5. Ejecutar pruebas de backend y frontend.

### Criterios de aceptación

- Recuentos correctos de aciertos, fallos y blancos.
- Porcentajes calculados sobre todas las respuestas del usuario.
- Comparación correcta entre preguntas simples y múltiples.
- Los intentos repetidos se contabilizan.
- Gráfico de anillo alimentado por la API real.
- Estado vacío sin divisiones por cero.
- Pruebas con varios usuarios para comprobar el aislamiento de estadísticas.

### Dependencias y alcance

- **D-01:** corrección por coincidencia exacta.
- **D-05:** Chart.js/ng2-charts.
- La issue #17 aporta los intentos y la #20 integrará el componente en el dashboard.
- Las dependencias de gráficos ya están declaradas.
- Figma `docs/figma/09-estadisticas.png` consultado. El gráfico Doughnut seguirá el requisito explícito de #16.
- No se prevén cambios en dependencias, esquema, rutas compartidas ni `data.sql`.

### Rama

**`feat/16-stats-accuracy-doughnut`**

Actualmente estás en `develop`, sin cambios locales. No existe una rama #16 en las referencias locales o remotas disponibles. `develop` coincide con `origin/develop` según esas referencias.

**Decisión menor propuesta** — Mostrar porcentajes con un decimal cuando sea necesario.

No he modificado archivos ni creado ramas.

**¿Confirmas este plan y la creación de la rama desde `develop`?**

> confirmo

<details><summary>8 previous messages</summary>

> Plan confirmado. Crearé la rama propuesta desde `develop` y desarrollaré las estadísticas y el componente de precisión. Aplicaré `backend-ad-psp` y `frontend-di-pmdm`, y después verificaré el resultado.
>
> <details><summary>Created 9 files, ran 2 commands</summary>
>
> - Ran `$base='backend/src/main/java/com/salesianostriana/dam/app_oposiciones'; Get-Content -LiteralPath "$base/attempts/AttemptController.java", "$base/users/UsuarioRepository.java"; Get-Content -LiteralPath frontend/src/main.ts, frontend/src/app/features/attempts/services/attempt.service.ts, frontend/src/app/features/attempts/models/attempt.model.ts; Get-Content -LiteralPath backend/src/test/java/com/salesianostriana/dam/app_oposiciones/attempts/AttemptEndpointIntegrationTest.java | Select-Object -First 115; Get-ChildItem -LiteralPath frontend/src/app -Recurse -Filter '*chart*' | Select-Object FullName; Get-Command java, npm, node | Select-Object Name, Source`
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/stats/AccuracyStatsController.java` (+22 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/stats/AccuracyStatsRepository.java` (+29 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/stats/AccuracyStatsService.java` (+41 -0)
> - Wrote `./backend/src/main/java/com/salesianostriana/dam/app_oposiciones/stats/dto/AccuracyBreakdownDto.java` (+9 -0)
> - Ran `Test-Path frontend/node_modules/ng2-charts; Test-Path backend/mvnw.cmd; java -version; node --version; npm.cmd --version; Get-Content -LiteralPath frontend/src/app/features/questions/pages/question-bank-page.component.ts | Select-Object -First 100; Get-Content -LiteralPath frontend/src/app/features/questions/services/question-bank.service.spec.ts | Select-Object -First 75; Get-Content -LiteralPath frontend/src/styles.css | Select-Object -First 90`
> - Wrote `./frontend/src/app/features/stats/components/accuracy-doughnut-chart/accuracy-doughnut-chart.component.css` (+11 -0)
> - Wrote `./frontend/src/app/features/stats/components/accuracy-doughnut-chart/accuracy-doughnut-chart.component.html` (+27 -0)
> - Wrote `./frontend/src/app/features/stats/components/accuracy-doughnut-chart/accuracy-doughnut-chart.component.ts` (+57 -0)
> - Wrote `./frontend/src/app/features/stats/models/accuracy-stats.model.ts` (+17 -0)
> - Wrote `./frontend/src/app/features/stats/services/accuracy-stats.service.ts` (+14 -0)
>
> </details>
>
> La rama está creada y la primera versión del contrato y del gráfico está escrita. Ahora añadiré pruebas con datos de varios intentos y revisaré que las consultas cuenten cada pregunta una sola vez.
>
> <details><summary>Created 3 files, ran 2 commands</summary>
>
> - Ran `.\mvnw.cmd verify`
> - Wrote `./backend/src/test/java/com/salesianostriana/dam/app_oposiciones/stats/AccuracyStatsTest.java` (+88 -0)
> - Wrote `./frontend/src/app/features/stats/components/accuracy-doughnut-chart/accuracy-doughnut-chart.component.spec.ts` (+49 -0)
> - Wrote `./frontend/src/app/features/stats/services/accuracy-stats.service.spec.ts` (+27 -0)
> - Ran `Get-Content -LiteralPath docs/claude/exportar-ia.md; Get-Content -LiteralPath .github/PULL_REQUEST_TEMPLATE.md; git status --short; git diff --stat; git branch --show-current`
>
> </details>
>
> ¿Qué integrante debe figurar como responsable de esta sesión de la issue #16?
> - miguel_angel (figura en la issue)
> - javier
> - daniel
> - manuel
>
> El build de Angular y las 59 pruebas web han pasado. Maven está ejecutando la verificación del backend. La exportación de IA sigue pendiente de identificar al integrante y disponer del archivo real.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./backend/src/test/java/com/salesianostriana/dam/app_oposiciones/stats/AccuracyStatsTest.java` (+2 -3)
>
> </details>
>
> **¿Qué integrante debe figurar como responsable de esta sesión de la issue #16?**
>
> miguel_angel (figura en la issue)
</details>

## Issue #16 — Implementación realizada

Rama `feat/16-stats-accuracy-doughnut` creada desde `develop`.

**Implementado**
- `GET /api/stats/accuracy` con consultas JPQL.
- DTO de aciertos, fallos, blancos y precisión por tipo.
- Gráfico Doughnut con Chart.js/ng2-charts.
- Estados de carga, error y ausencia de datos.
- Pruebas de estadísticas y componentes.

### Verificación

| Control | Resultado |
|---|---|
| Angular build | ✅ PASA |
| Angular tests | ✅ 59/59 |
| Pruebas de precisión backend | ✅ 2/2 |
| Maven verify | ❌ 1 error entre 69 pruebas |

El error corresponde a `GlobalExceptionHandlerWebTest`, fuera de los archivos modificados. Su contexto Spring no carga una dependencia compartida.

### Registro IA pendiente

Exporta la conversación completa desde Codex a

`ia/miguel_angel/issue-16_precision-global_2026-12-21.md`

Después podré comprobarla con `registrar-uso-ia`. No he generado una exportación ficticia.

### Borrador de PR

**Título** `[#16] Estadística de precisión global y gráfico Doughnut`

```markdown
## Descripción

Closes #16

Añade estadísticas de precisión por usuario mediante JPQL.
Incluye recuentos de aciertos, fallos y blancos, comparación
entre preguntas simples y múltiples y un gráfico Doughnut.

## Checklist

- [x] Desarrollo backend y frontend de la funcionalidad
- [x] DTOs mediante records
- [ ] Verificación completa de Maven pendiente
- [ ] Integración en dashboard prevista en #20
- [ ] Exportación completa de IA pendiente

## Cómo probarlo

Backend
.\mvnw.cmd verify

Frontend
npm run build
npm test -- --watch=false

Consultar GET /api/stats/accuracy.

## Pendiente

Resolver el error de contexto de GlobalExceptionHandlerWebTest.
Completar la exportación IA.
```

**Estado** — No lista todavía para revisión. No he creado commits ni publicado la PR. Quedan pendientes la verificación completa del backend y la evidencia IA.
