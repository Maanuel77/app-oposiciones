## Descripción

<!-- Qué cambia esta PR y por qué -->

## Checklist obligatoria antes de pedir revisión

- [ ] Issue vinculada (`Closes #XX`) y desarrollo vertical completo (Backend + Frontend cuando aplica).
- [ ] Ningún Controller devuelve entidades JPA; uso exclusivo de `record` DTOs con Bean Validation (`@Valid`).
- [ ] Asociaciones JPA en `FetchType.LAZY` y consultas optimizadas con `@EntityGraph` / `Pageable` sin problema `N+1`.
- [ ] Errores gestionados mediante `ProblemDetail` (RFC 9457).
- [ ] Formularios implementados con Angular `Reactive Forms` y control de acceso por rol (`USER` / `ADMIN`).
- [ ] Sesión completa de IA exportada en `ia/<nombre>/<tarea>_<fecha>.md` (o `.pdf`).
