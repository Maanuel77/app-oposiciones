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
├── docs/           # Figma, diagrama E-R, colección Postman y arquitectura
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

## Puesta en marcha

### Requisitos

- Java 25
- Node.js 24.15 o posterior de la rama 24, con npm
- Docker Desktop, solo para probar el perfil de producción con PostgreSQL

Los comandos son de PowerShell y parten de la raíz del repositorio.

### Desarrollo

API en `http://localhost:8080`, con H2 en memoria y datos de prueba que se recargan en cada arranque:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Web en `http://localhost:4200`, en otra terminal:

```powershell
cd frontend
npm ci
npm start
```

Usuarios de prueba, solo en desarrollo. La contraseña de los tres es `password`:

| Email | Rol |
| --- | --- |
| `admin@opos.es` | ADMIN |
| `javier@opos.es` | USER |
| `laura@opos.es` | USER |

Documentación interactiva de la API: `http://localhost:8080/swagger-ui.html`.

### Producción

La API usa PostgreSQL, conserva los datos entre reinicios y arranca sin datos de prueba. Se configura con variables de entorno:

| Variable | Obligatoria | Valor |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | Sí | `prod` |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Sí | Base de datos y credenciales |
| `DB_HOST`, `DB_PORT` | No | `localhost` y `5432` por defecto |
| `JWT_SECRET` | Sí | Cadena aleatoria propia de 32 caracteres o más |
| `JWT_EXPIRATION_MINUTES` | No | `60` por defecto |
| `CORS_ALLOWED_ORIGINS` | Si la web no está en `http://localhost:4200` | URL de la web |
| `SERVER_PORT` | No | `8080` por defecto |

Para probarla en local con la base de datos de `docker-compose.yml`, en una misma terminal:

```powershell
$env:DB_NAME="oposiciones"; $env:DB_USER="oposiciones"
$env:DB_PASSWORD="<contraseña propia>"
$env:JWT_SECRET="<cadena aleatoria de 32 o más caracteres>"
$env:SPRING_PROFILES_ACTIVE="prod"
docker compose up -d
cd backend
.\mvnw.cmd spring-boot:run
```

`DB_PASSWORD` se fija la primera vez que se crea el volumen de datos. Si el puerto 5432 está ocupado, define también `$env:DB_PORT` con otro valor antes de arrancar.

**Primer administrador.** El registro siempre crea usuarios con rol USER. Regístrate en la web, cambia el rol en la base de datos y vuelve a iniciar sesión:

```powershell
docker exec app-oposiciones-postgres psql -U oposiciones -d oposiciones -c "UPDATE users SET rol = 'ADMIN' WHERE email = 'tu-email@ejemplo.com';"
```

A partir de ahí, ese usuario puede cambiar roles desde la pantalla «Usuarios».

**Web.** Antes de compilar, pon la URL real de la API en `apiUrl`, dentro de `frontend/src/environments/environment.prod.ts`: el valor incluido es un ejemplo. El resultado queda en `frontend/dist/app-oposiciones/`.

```powershell
cd frontend
npm ci
npm run build
```

El servidor web debe devolver `index.html` para las rutas de Angular.

Si ya tenías una base de datos anterior al banco de preguntas, lee antes [`docs/banco-preguntas.md`](docs/banco-preguntas.md).

### Pruebas

```powershell
cd backend
.\mvnw.cmd verify
```

```powershell
cd frontend
npm test -- --watch=false
```

## Documentación

- [Diagrama entidad-relación](docs/diagrama-er.md)
- [Colección Postman](docs/postman/app-oposiciones.postman_collection.json): impórtala en Postman, arranca la API en desarrollo y ejecuta las carpetas en orden.
- [Capturas de Figma](docs/figma/README.md)
- [Arquitectura y reparto](docs/ARQUITECTURA_Y_REPARTO.md)
- [Banco de preguntas](docs/banco-preguntas.md)

## Permisos

| Acción | USER | ADMIN |
| --- | --- | --- |
| Hacer tests; ver su corrección, historial y estadísticas | Sí | Sí |
| Crear, editar y borrar tests y preguntas | Solo los suyos | Todos |
| Ver las soluciones de un test sin entregarlo | Solo en los suyos | Todos |
| Ver intentos de otros usuarios | No | Sí |
| Gestionar etiquetas y usuarios | No | Sí |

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
