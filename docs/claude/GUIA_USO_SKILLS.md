# Guía de uso de las skills — App de Oposiciones (Claude Code y Codex)

Guía para Javier, Daniel, Miguel Ángel y Manuel. Explica qué hace cada skill, cuándo usarla y en qué orden dentro del flujo **issue → rama → PR → dos aprobaciones**. Sirve igual para **Claude Code** y para **ChatGPT Codex**: las skills son las mismas, solo cambia cómo se invocan.

> Las skills **no sustituyen** las dos aprobaciones de compañeros, no fusionan, no etiquetan la `v1.0`, no inventan conversaciones de IA y no publican nada en GitHub si no se lo pides expresamente en ese momento.

---

## 1. Qué hay en el paquete

```
AGENTS.md                      # Reglas comunes (Codex lo lee; Claude lo importa)
CLAUDE.md                      # Importa AGENTS.md + lo específico de Claude Code
.claude/
├── settings.json              # Bloqueos: secretos, .github/, push a main/develop, --force
└── skills/<10 skills>/        # FUENTE ÚNICA de las skills
.agents/skills/<10 skills>/    # Versión Codex, GENERADA (no editar a mano)
.codex/rules/app-oposiciones.rules   # Bloqueos equivalentes para Codex
docs/claude/
├── requisitos.md        # Requisitos del guion (R-…) con fuente y página
├── decisiones.md        # Decisiones del equipo (D-…) y pendientes (P-…)
├── protocolo-dudas.md   # Cómo pregunta la IA (opción múltiple)
├── repositorio.md       # ÚNICA fotografía fechada: versiones, comandos, estructura
├── fuentes.md           # Qué material docente leer para cada tema
├── exportar-ia.md       # Cómo exportar la sesión para ia/ en cada herramienta
├── backlog.json         # Copia de las issues (referencia, no estado real)
├── VALIDACION.md        # Qué se ha comprobado del paquete
├── GUIA_USO_SKILLS.md   # Esta guía
└── herramientas/        # generar_skills_codex.py, validar_paquete.py
docs/docentes/           # Material de los profesores: SOLO LOCAL, no va a git
```

---

## 2. Puesta en marcha (cada integrante, una vez)

1. Clona el repo, cambia a `develop` y haz `git pull`.
2. **Copia el material docente** del zip del equipo a `docs/docentes/`. Su `.gitignore` impide subirlo: el repo es público y hay exámenes y documentos de los profesores (D-08). Sin el material, la IA te avisará una vez y trabajará con la documentación oficial.
3. Autentica GitHub CLI: `gh auth login`. Las skills leen issues, PR y diffs con `gh`.
4. Herramientas del stack: Java + Maven Wrapper para `backend/` y Node/npm para `frontend/` (versiones en `pom.xml` y `package.json`).
5. Abre la herramienta de IA **en la raíz del monorepo**, no en `backend/` ni en `frontend/`.

### Claude Code

- Escribe `/`: deben aparecer las 10 skills.
- `.claude/settings.json` se aplica solo. Puedes añadir tus preferencias personales en `.claude/settings.local.json`, que no se sube.

### Codex

- Codex lee `AGENTS.md` y descubre las skills en `.agents/skills/`. Escribe `$` o usa `/skills` para verlas.
- Para que cargue `.codex/rules/`, el proyecto tiene que estar marcado **de confianza** en Codex (en tu `~/.codex/config.toml`: `[projects."<ruta del repo>"]` con `trust_level = "trusted"`, o aceptándolo cuando Codex lo pregunte). Reinicia Codex después.
- Comprueba las reglas con:
  ```text
  codex execpolicy check --pretty --rules .codex/rules/app-oposiciones.rules -- git push origin main
  ```

---

## 3. Las 10 skills

| Skill | Claude Code | Codex | Automática | Para qué |
| --- | --- | --- | --- | --- |
| planificar-issue | `/planificar-issue 17` | `$planificar-issue 17` | Sí | Plan, contrato, dependencias, pruebas y decisiones |
| backend-ad-psp | `/backend-ad-psp 17` | `$backend-ad-psp 17` | Sí | Implementar la API Spring Boot |
| frontend-di-pmdm | `/frontend-di-pmdm 17` | `$frontend-di-pmdm 17` | Sí | Implementar la web Angular |
| verificar-funcionalidad | `/verificar-funcionalidad 17` | `$verificar-funcionalidad 17` | Sí | Tabla PASA/FALLA/BLOQUEADO con evidencias |
| preparar-pr | `/preparar-pr 17` | `$preparar-pr 17` | Sí | Comprobaciones previas y descripción con la plantilla |
| defender-codigo | `/defender-codigo 17` | `$defender-codigo 17` | Sí | Preguntas tipo profesor sobre tu código |
| revisar-pr | `/revisar-pr 25` | `$revisar-pr 25` | **No** | Revisión técnica independiente, solo lectura |
| registrar-uso-ia | `/registrar-uso-ia 17 manuel` | `$registrar-uso-ia 17 manuel` | **No** | Guardar y revisar la exportación de la sesión |
| preparar-entrega | `/preparar-entrega` | `$preparar-entrega` | **No** | Checklist de la v1.0 y comandos de etiqueta preparados |
| actualizar-contexto | `/actualizar-contexto` | `$actualizar-contexto` | **No** | Refrescar repositorio.md, backlog.json y decisiones |

«Automática» significa que la IA puede usarla por su cuenta cuando encaja con lo que pides (por ejemplo, «implementa el login»). Las marcadas **No** solo se ejecutan si escribes el comando.

---

## 4. Cuando la IA tiene dudas: preguntas de opción múltiple

Decisión del equipo (D-07): la IA **pregunta solo las decisiones reales** y deja que el equipo decida. Por ejemplo: falta una regla de negocio, hay una contradicción entre issues, el cambio toca el área de otro compañero o la acción es irreversible o pública. Lo trivial lo decide ella y lo indica como «Decisión menor».

- **Claude Code:** aparece un cuadro con 2–4 opciones. La primera es la recomendada, marcada «(Recomendado)». Puedes elegir una o escribir tu propia respuesta.
- **Codex:** aparece un bloque de texto así, y respondes con la letra:

```text
❓ DECISIÓN NECESARIA — Permisos de edición de tests (issue #11)
Contexto: #11 permite editar al creador y #13 solo a ADMIN.

  A) Creador y ADMIN (Recomendado) — coincide con #11; hay que comprobar la propiedad en el servicio.
  B) Solo ADMIN — más simple; cambia el contrato de #11.

Responde con la letra (o escribe otra alternativa).
Mientras tanto avanzo con: DTOs y validaciones, que no dependen de esto.
```

Antes de preguntar, la IA consulta `decisiones.md`, así que **lo que registréis allí no se vuelve a preguntar**. Cuando respondáis algo que afecta a varias issues, la IA propondrá añadirlo como D-NN; aceptadlo en una PR de documentación.

Detalles en [protocolo-dudas.md](protocolo-dudas.md).

---

## 5. Flujo recomendado para una issue

```
 1. planificar-issue 17            ← plan, contrato y preguntas de decisión
 2. git checkout develop && git pull && git checkout -b feat/17-motor-correccion
 3. backend-ad-psp 17              ← API
 4. frontend-di-pmdm 17            ← Angular (misma issue: reparto vertical)
 5. verificar-funcionalidad 17     ← corrige lo que FALLE
 6. defender-codigo 17             ← (opcional) comprueba que lo entiendes
 7. Exporta la sesión (sección 6) → registrar-uso-ia 17 manuel
 8. preparar-pr 17                 ← descripción lista; tú haces push y creas la PR
 9. Otro compañero: revisar-pr <nº> (en Claude se aísla sola; en Codex, sesión nueva)
10. Dos compañeros aprueban en GitHub → merge a develop
```

En la práctica puedes encadenar varios pasos en un mensaje:

```text
/planificar-issue 17
(responde a las preguntas)
Implementa la issue según el plan con backend-ad-psp y frontend-di-pmdm,
y termina con verificar-funcionalidad.
```

Consejos:

- Planificación e implementación **en la misma sesión**, para que la IA recuerde el contrato y las decisiones.
- La revisión, **siempre independiente**. En Claude Code, `revisar-pr` se ejecuta en un subagente sin el historial de la conversación. En Codex, abre una sesión nueva.
- Si haces `/clear` o abres una sesión nueva, vuelve a lanzar la skill con el número de issue.

---

## 6. Exportar la sesión para `ia/` (requisito R-IA)

La IA no puede exportar su propia conversación: lo haces tú.

- **Claude Code:** al terminar, `/export ia/manuel/issue-17_motor-correccion_2026-12-18.md` y después `/registrar-uso-ia 17 manuel`.
- **Codex:** no tiene un comando de exportación documentado. Copia la conversación completa (o guárdala en PDF) en el archivo y luego `$registrar-uso-ia 17 manuel <ruta>`.

`registrar-uso-ia` comprueba que está completa, oculta los secretos y te dice si queda **completo**, **incompleto** o **pendiente**. Más detalle en [exportar-ia.md](exportar-ia.md).

---

## 7. Las skills en detalle

### planificar-issue
Lee la issue con sus comentarios y el código real de `develop`, y clasifica cada condición como docente (R-…), acuerdo (D-…) o propuesta. Define el contrato (ruta, DTOs, estados, rol, propiedad), las dependencias y las pruebas de aceptación. Agrupa las dudas en **una tanda** de preguntas. No toca la issue ni el tablero; si quieres conservar el contrato, te redacta el comentario.

### backend-ad-psp
DTOs en todo, LAZY efectivo (`@ManyToOne` y `@OneToOne` son EAGER por defecto), conversión a DTO dentro de la transacción y paginación compatible con grafos sin desactivar la protección de Hibernate. Las estrategias están en `trampas-jpa.md`, dentro de la skill. Autorización en el servidor, Problem Details también para 401/403 y pruebas reales. Pregunta antes de tocar seguridad, el handler global, el `data.sql` de otro o el `pom.xml`. Termina con 3–5 puntos **para defender**.

### frontend-di-pmdm
Usa la versión de Angular instalada (no la de los ejemplos), el interceptor, la autenticación y el layout compartidos, Reactive Forms con `FormArray`, guardas por rol probadas con URL directa, environments y gráficos con datos reales. Pregunta antes de añadir dependencias o tocar piezas compartidas.

### verificar-funcionalidad
Tabla criterio → comprobación → evidencia → resultado, con la batería de `casos.md`: permisos, otro usuario, paginación, multirrespuesta (parcial, extra, blanco, ajena, duplicados), segundo intento, Angular y entornos. Si añades «solo verificar», no toca el código. «Lista para revisión humana» no equivale a aprobación.

### preparar-pr
Comprueba la rama, que esté al día con `develop`, el diff, si toca áreas de otros, la verificación, el export de IA y que no haya secretos. Rellena **la plantilla real** marcando solo lo comprobado. Crea la PR solo si se lo pides. Te sugiere revisores según el área tocada.

### defender-codigo
Te hace 6–10 preguntas (tipo test y abiertas) sobre **tu** código, citando archivo y línea, corrige cada respuesta y termina con tus puntos débiles y fuentes de repaso. No escribe código.

### revisar-pr (manual)
Revisión independiente y de solo lectura: seguridad, filtraciones, DTOs, validación, Problem Details, JPA, corrección, contratos y proceso (ver `checklist.md`). Hallazgos por gravedad con archivo:línea y una sección «Decisiones para el equipo» en formato de opción múltiple. Publicarla en GitHub requiere pedirlo después. **No cuenta como aprobación**: el check `both-owners-approval` puede pasar con una sola aprobación si el autor es owner.

### registrar-uso-ia (manual)
Calcula la ruta `ia/<integrante>/issue-NN_<tema>_<fecha>.md`, te dice el paso exacto para exportar, revisa que esté completo y oculta secretos. Nunca inventa conversaciones ni crea archivos vacíos.

### preparar-entrega (manual)
Tiempo restante hasta el **23/12/2026 a las 11:00**, PR e issues abiertas, matriz R-DOM…R-ENT con evidencias, builds y tests sobre `develop` en un worktree aislado, y evidencias de IA y Figma. Te deja **preparados** (sin ejecutarlos) los comandos de merge y `git tag v1.0`.

### actualizar-contexto (manual)
Regenera desde `develop` y GitHub la fotografía de `repositorio.md` y `backlog.json`, y propone (sin aplicar) nuevas decisiones para `decisiones.md`. Úsala cuando cambien dependencias, estructura o issues.

---

## 8. Protecciones

| Bloqueado (no se puede saltar) | Pide confirmación |
| --- | --- |
| Leer `token.txt` y `.env*` | Cualquier `git push` |
| Editar `.github/` (solo Claude) | `gh pr create / merge / review / comment` |
| `git push` a `main` o `develop` | `gh issue comment / edit / close` |
| `git push --force` / `-f` / `--delete` | `git tag` |

Las reglas comparan el texto del comando, así que una variante rara (por ejemplo `git -C . push origin main`) podría no detectarse, y en Windows las reglas de Bash no cubren la herramienta de PowerShell de Claude Code. **La barrera real es la protección de ramas de GitHub**; estas reglas son una red de seguridad adicional. Si necesitas desactivar una regla para ti, usa `.claude/settings.local.json` y coméntalo con el equipo.

---

## 9. Mantener el paquete

- **Edita solo `.claude/skills/`.** Después, regenera la versión de Codex y valida:
  ```text
  python -I docs/claude/herramientas/generar_skills_codex.py .
  python -I docs/claude/herramientas/validar_paquete.py .
  ```
  El validador comprueba el frontmatter, que la versión de Codex esté sincronizada, los enlaces rotos, que no haya datos fechados en las skills ni secretos, y el tamaño de `AGENTS.md`.
- Las **reglas comunes** van en `AGENTS.md` (las leen las dos herramientas). En `CLAUDE.md`, solo lo específico de Claude.
- Los **datos que caducan** (versiones, SHA, dependencias instaladas) van **solo** en `repositorio.md`. Actualízalo con `actualizar-contexto`.
- Las **decisiones** van en `decisiones.md`. Una pendiente (P-…) que se resuelve pasa a D-NN.
- Las **aclaraciones del profesor** van en `requisitos.md`, con su fuente.

---

## 10. Problemas frecuentes

| Problema | Causa | Solución |
| --- | --- | --- |
| La skill no aparece | La herramienta está abierta en `backend/` o `frontend/` | Ábrela en la raíz del monorepo |
| Codex no aplica las reglas | El proyecto no está marcado como de confianza | Márcalo y reinicia Codex |
| «No encuentro el material docente» | `docs/docentes/` vacío | Copia el material del zip del equipo |
| No puede leer la issue o la PR | `gh` sin autenticar | `gh auth login` |
| Push bloqueado | Push a `main`/`develop` o forzado | Correcto: integra mediante PR |
| La verificación sale BLOQUEADO | Falta PostgreSQL, red o Java/Node | Arregla el entorno; no es un fallo del código |
| La IA vuelve a preguntar algo decidido | No consta en `decisiones.md` | Regístralo como D-NN |
| El validador dice que `.agents/skills` no coincide | Alguien editó una skill sin regenerar | Ejecuta `generar_skills_codex.py` |
| El check de owners pasa con una aprobación | El autor es owner | Hacen falta igualmente dos compañeros |
