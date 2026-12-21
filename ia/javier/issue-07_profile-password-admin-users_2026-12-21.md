# Actualiza usuarios y paginación frontend

> En la rama actual \`feat/07-profile-password-admin-users\`, realiza únicamente estos cambios independientes de interfaz, rutas, columnas y paginación en \`frontend/\`:\
> \
> Reglas:\
> \- No cambies de rama, no modifiques archivos de \`backend/\`, no toques el CSS del catálogo ni hagas \`git commit\` o \`git push\`.\
> \- En Windows PowerShell 5.1 ejecuta un comando por línea (sin \`&&\`) usando \`npm.cmd\`.\
> \
> Cambios:\
> 1\. \`users.service.ts\`: sustituye las rutas relativas \`/api/...\` por \`${environment.apiUrl}/users\` y \`${environment.apiUrl}/admin/users\`, siguiendo el mismo patrón de URL base de \`auth.service.ts\`.\
> 2\. \`navbar.component.ts\` (y su plantilla HTML si aplica): cambia el enlace «Usuarios» de \`/users\` a \`/admin/users\` y añade un enlace visible a \`/profile\`.\
> 3\. \`user-admin-list-page-component.html\`: elimina las columnas «Intentos» y «Alta» (cabeceras \`\<th>\` y celdas \`\<td>\` con guiones) para mostrar únicamente los campos reales que devuelve \`UserSummaryDto\` (\`id\`, \`nombre\`, \`email\`, \`rol\`, \`activo\`).\
> 4\. Añade pruebas unitarias básicas para:\
> &#x20;  \- \`UsersService\`: construcción de URLs con \`environment.apiUrl\` y envío de parámetros de filtro y paginación.\
> &#x20;  \- \`UserAdminListPageComponent\`: conversión entre página base 1 (\`ng-bootstrap\`) y base 0 (\`Pageable\`) y reversión del selector/interruptor ante error HTTP.\
> 5\. Ejecuta \`npm.cmd run build\` y \`npm.cmd test -- --watch=false\` en \`frontend/\` y muestra los resultados reales y la lista de archivos modificados.

<details><summary>5 previous messages</summary>

> Comprobaré la rama y el estado del repositorio, y revisaré los componentes y contratos necesarios antes de aplicar los cambios en `frontend/`.
>
> La rama es la solicitada y ya hay cambios locales ajenos en `backend/` y `app.routes.ts`, que conservaré. El listado incluye también una columna «Acciones» sin datos propios del DTO; mostraré el ID junto al nombre y mantendré los controles de rol y estado en sus columnas.
>
> <details><summary>Created 2 files, edited 4 files, ran a command</summary>
>
> - Ran `Get-Content frontend/src/app/features/auth/auth.service.ts | Select-String -Pattern 'environment|apiUrl|Url'
> Get-ChildItem frontend/src/app -Recurse -Filter '*.spec.ts' | Select-Object -ExpandProperty FullName
> Get-Content frontend/tsconfig.spec.json
> Get-Content frontend/angular.json`
> - Wrote `./frontend/src/app/core/layout/navbar.component.ts` (+2 -1)
> - Wrote `./frontend/src/app/features/users/user-admin-list-page-component/user-admin-list-page-component.html` (+1 -24)
> - Wrote `./frontend/src/app/features/users/users.service.ts` (+3 -2)
> - Wrote `./frontend/src/app/core/layout/navbar.component.spec.ts` (+3 -1)
> - Wrote `./frontend/src/app/features/users/user-admin-list-page-component/user-admin-list-page-component.spec.ts` (+68 -0)
> - Wrote `./frontend/src/app/features/users/users.service.spec.ts` (+62 -0)
>
> </details>
>
> Los cambios de interfaz y las pruebas están añadidos. Ejecutaré el build y la suite completa desde `frontend/` para comprobar los resultados reales.
>
> <details><summary>Edited a file, ran a command</summary>
>
> - Ran `npm.cmd test -- --watch=false`
> - Wrote `./frontend/src/app/features/users/user-admin-list-page-component/user-admin-list-page-component.spec.ts` (+2 -1)
>
> </details>
</details>

Cambios realizados en `frontend/`, sin cambiar de rama ni modificar `backend/` o el CSS del catálogo. Sin commits ni push.

**Resultados**
- `npm.cmd run build` ✅ Correcto, con dos advertencias de tamaño.
- `npm.cmd test -- --watch=false` ✅ 23 pruebas aprobadas, 8 archivos.

**Archivos modificados o añadidos**
- `users.service.ts`
- `users.service.spec.ts`
- `navbar.component.ts`
- `navbar.component.spec.ts`
- `user-admin-list-page-component.html`
- `user-admin-list-page-component.spec.ts`

Se actualizaron las URLs, los enlaces y las columnas. Las pruebas verifican la paginación y la reversión de los controles ante errores HTTP.
