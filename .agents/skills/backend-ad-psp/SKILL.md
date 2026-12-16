---
name: backend-ad-psp
description: "Implementa o corrige la API Spring Boot de App de Oposiciones: DTOs, JPA LAZY, grafos de entidad, paginación, JWT y roles, Bean Validation, Problem Details, intentos y estadísticas. Úsala para cualquier trabajo backend de AD/PSP."
---
<!-- Generado desde .claude/skills/backend-ad-psp/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->

# Implementar backend AD/PSP

Entrada: el texto que acompaña a `$backend-ad-psp` (formato: `<nº issue> [alcance concreto]`). Si no hay plan previo de esta issue en la conversación, haz primero un plan breve como en `planificar-issue`.

## Antes de escribir código

1. Lee la issue, `AGENTS.md`, [requisitos](../../../docs/claude/requisitos.md), [decisiones](../../../docs/claude/decisiones.md) y [repositorio](../../../docs/claude/repositorio.md). Mantén la responsabilidad vertical con el frontend de la misma issue.
2. Lee el `pom.xml`, los `application*.yml` y las clases actuales. **Las versiones y la configuración las dictan esos archivos**, no un tutorial ni la fotografía de `repositorio.md`. Localiza los paquetes reales antes de crear otros; si la estructura por capas choca con la de dominios del reparto, pregunta.
3. Busca el tema en [fuentes docentes](../../../docs/claude/fuentes.md) y adapta el patrón al dominio y a las APIs instaladas. Que un ejemplo antiguo devuelva una entidad no autoriza a hacerlo aquí.

## Reglas

4. **DTOs** de entrada y salida (records si así lo acuerda la issue), también en objetos anidados, páginas, colecciones y errores. Nunca expongas `passwordHash`, secretos ni soluciones de examen.
5. **Validación** en DTOs (Bean Validation, incluidos los anidados con `@Valid`) y en el servicio: referencias existentes, propiedad, respuestas que pertenecen a su pregunta y preguntas que pertenecen al test. Admite una o varias correctas. La corrección y la nota se calculan en el servidor siguiendo D-01; rechaza identificadores duplicados o ajenos.
6. **LAZY efectivo.** `@ManyToOne` y `@OneToOne` son EAGER por defecto: decláralos LAZY. Carga lo necesario con `@EntityGraph` o consultas y convierte a DTO dentro de la transacción del servicio (con `open-in-view: false`, el controlador no puede inicializar relaciones).
7. **Paginación con colecciones.** Antes de combinar `Pageable` con un grafo de colección, mira el SQL y la cardinalidad. No desactives `fail_on_pagination_over_collection_fetch`. Si chocan, aplica la estrategia de [trampas-jpa.md](trampas-jpa.md) o la que fije `decisiones.md` (P-05); si no está fijada, pregunta.
8. **Seguridad en el servidor.** JWT, USER/ADMIN y propiedad del recurso (D-02). El registro nunca permite obtener ADMIN. Ocultar un botón no es autorizar.
9. **Errores** de validación, dominio y seguridad como Problem Details. Los 401 y 403 pasan por el `AuthenticationEntryPoint` y el `AccessDeniedHandler` de Spring Security, no por `@RestControllerAdvice`. Comprueba la respuesta HTTP real. El handler global es de Daniel: coordina antes de cambiarlo.
10. **Entornos.** Respeta la separación dev/prod y los bloques de `data.sql` por integrante. Prod conserva datos y no carga semillas. Prueba con una base aislada; nunca vacíes una existente.
11. **Pruebas** que detecten errores de lógica, contrato, permisos o persistencia del cambio, por ejemplo `@WebMvcTest` o `@SpringBootTest` con `spring-security-test` y `@DataJpaTest` para consultas. Un test de contexto vacío no basta. Ejecuta `mvnw.cmd verify` (Windows) o `./mvnw verify` desde `backend/`.

## Dudas

Aplica el [protocolo de dudas](../../../docs/claude/protocolo-dudas.md). Pregunta siempre antes de cambiar piezas compartidas (seguridad, handler de errores, `data.sql` ajeno, dependencias del `pom.xml`) o un contrato que ya consume otra pantalla.

## Entrega

- Archivos cambiados y por qué.
- **Contrato consumible por Angular:** ruta, DTO JSON de ejemplo, estados y errores.
- Comandos ejecutados con su resultado, separando fallo del producto y bloqueo de entorno.
- Limitaciones y decisiones tomadas.
- **Para defender:** 3–5 puntos del código que el responsable debe saber explicar (por qué LAZY y el grafo, cómo se autoriza, cómo se calcula la nota…). Sugiere `defender-codigo` para practicarlo.

Para cerrar: `verificar-funcionalidad` y, si se usó IA, la exportación con `registrar-uso-ia`.
