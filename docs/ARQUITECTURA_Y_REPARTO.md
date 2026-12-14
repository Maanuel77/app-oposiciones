# Arquitectura y reparto del trabajo

Matriz de cobertura evaluable: **todos hacen de todo** (Figma, JPA `LAZY`, `@EntityGraph`, `Pageable`, DTOs, Bean Validation, `ProblemDetail`, Reactive Forms, roles `USER`/`ADMIN`, Chart.js y carpeta `/ia`), salvo el **núcleo de Seguridad JWT**, centralizado en Javier.

## Mapa anti-conflictos Git

### Paquetes Spring Boot (`backend/src/main/java/.../`)

| Paquete | Responsable |
|---|---|
| `auth/`, `users/` | Javier |
| `common/error/`, `tests/`, `tags/` | Daniel |
| `questions/` | Miguel Ángel |
| `attempts/` | Manuel |
| `stats/` | 4 controladores independientes bajo `@RequestMapping("/api/stats")` (ver abajo) |

Controladores de `stats/` (uno por integrante para evitar conflictos de merge):

| Controlador | Responsable |
|---|---|
| `ActivityStatsController` | Javier |
| `TagStatsController` | Daniel |
| `AccuracyStatsController` | Miguel Ángel |
| `EvolutionStatsController` | Manuel |

### Módulos Angular (`frontend/src/app/`)

| Carpeta | Responsable |
|---|---|
| `core/auth/`, `features/auth/`, `features/users/` | Javier |
| `core/layout/`, `features/tests/`, `features/tags/` | Daniel |
| `features/questions/` | Miguel Ángel |
| `features/attempts/`, contenedor `features/stats/stats-dashboard/` | Manuel |

Componentes de gráficos en `features/stats/components/` (4 subcarpetas aisladas, 1 componente `Chart.js` por integrante):

| Subcarpeta | Responsable |
|---|---|
| `activity-bar-chart/` | Javier |
| `tag-radar-chart/` | Daniel |
| `accuracy-doughnut-chart/` | Miguel Ángel |
| `evolution-line-chart/` | Manuel |

### Rutas Angular (`app.routes.ts`)

Divididas en **4 bloques comentados**, con separación de líneas, uno por integrante.

### Orden estricto de bloques en `data.sql` (perfil `dev`)

1. `-- 1. USUARIOS (Javier)`
2. `-- 2. ETIQUETAS Y TESTS (Daniel)`
3. `-- 3. PREGUNTAS Y RESPUESTAS (Miguel Angel)`
4. `-- 4. INTENTOS / REALIZACIONES (Manuel)`
