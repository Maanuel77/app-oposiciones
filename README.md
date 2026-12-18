# App de Oposiciones

Monorepo del proyecto interdisciplinar de 2º DAM: aplicación de preparación de exámenes tipo test para oposiciones a la Junta de Andalucía, con **Spring Boot** (backend) y **Angular** (frontend).

## Fecha límite de entrega

**23 de diciembre de 2026 antes de las 11:00**, mediante un commit etiquetado como `v1.0`.

## Estructura del monorepo

```
app-oposiciones/
├── backend/        # API REST Spring Boot
├── frontend/       # Aplicación web Angular
├── mobile/         # Reservado para futuras versiones del cliente móvil (PMDM)
├── docs/           # Figma, diagrama E-R, colección Postman/Bruno y arquitectura
├── ia/             # Sesiones de IA exportadas, una carpeta por integrante
│   ├── javier/
│   ├── daniel/
│   ├── miguel_angel/
│   └── manuel/
└── .github/
    ├── CODEOWNERS
    └── PULL_REQUEST_TEMPLATE.md
```

El reparto de paquetes, módulos y bloques de `data.sql` está en [`docs/ARQUITECTURA_Y_REPARTO.md`](docs/ARQUITECTURA_Y_REPARTO.md).

## Imágenes de la aplicación

Angular sirve estos recursos desde `frontend/public/images/`.

| Recurso | Dirección pública | Uso |
| --- | --- | --- |
| `logo.webp` | `/images/logo.webp` | Logo de la aplicación |
| `login-examen.webp` | `/images/login-examen.webp` | Pantalla de acceso |
| `dashboard-sevilla.webp` | `/images/dashboard-sevilla.webp` | Área de estudio |

## Regla de oro de los IDEs

Cada subproyecto se abre **directamente** en su IDE, nunca la raíz del monorepo:

| Carpeta                  | IDE                    |
|--------------------------|------------------------|
| `app-oposiciones/backend`  | IntelliJ IDEA          |
| `app-oposiciones/frontend` | VS Code / WebStorm     |

## Flujo de trabajo Git

**1 Issue = 1 Rama creada desde `develop` = 1 Pull Request hacia `develop`**, aprobada por al menos dos compañeros.

```bash
git checkout develop && git pull
git checkout -b feat/05-spring-security-jwt-auth   # nombre sugerido en la issue
# ... commits ...
git push -u origin feat/05-spring-security-jwt-auth
```

- Abre la PR hacia `develop` usando la plantilla y enlaza la issue con `Closes #XX`.
- GitHub exige dos aprobaciones de compañeros para fusionar una PR. Los cambios nuevos invalidan las aprobaciones anteriores. `CODEOWNERS` sirve para solicitar revisiones automáticamente, no para exigirlas.
- Sube la exportación de tu sesión de IA a `ia/<nombre>/<tarea>_<fecha>.md`.
- Cuando `develop` esté estable se integra en `main` y se etiqueta `v1.0`.
