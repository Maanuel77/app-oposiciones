# Lista de comprobación para revisar una PR

Úsala como guía, no como formulario: informa solo de lo que encuentres con evidencia.

## Seguridad y datos (suelen ser bloqueantes)

- El registro o la edición de perfil permiten asignarse ADMIN (por ejemplo, un campo `rol` en el DTO de entrada).
- Endpoint sin comprobación de rol o de propiedad: un USER accede a intentos, perfiles o estadísticas ajenos cambiando el id.
- Respuesta que incluye `passwordHash`, el token, `esCorrecta` en el examen antes de entregar, o datos de otro usuario.
- La nota o la corrección se aceptan desde el cliente.
- Secretos en el código, en `application*.yml` o en los environments de Angular.
- Cambios en `.github/`, CODEOWNERS o en las protecciones sin encargo.

## API

- Un controlador devuelve una entidad, o un DTO contiene una entidad anidada o una `Page<Entidad>`.
- Falta `@Valid`, sobre todo en DTOs anidados o listas.
- Errores fuera del formato Problem Details (incluidos 401 y 403 de Spring Security).
- Códigos HTTP incoherentes con el contrato de la issue.

## JPA

- `@ManyToOne` o `@OneToOne` sin `LAZY`.
- `@EntityGraph` de colección con `Pageable` (o la protección de Hibernate desactivada).
- Conversión a DTO fuera de la transacción con `open-in-view: false`.
- Dos `List` con fetch simultáneo (`MultipleBagFetchException`).
- Borrados en cascada que eliminan intentos históricos.

## Corrección de tests (D-01)

- Se da por acertada una selección parcial o con extras.
- No se rechazan respuestas de otra pregunta u otro test, ni ids duplicados.
- No se permite repetir un test, o el segundo intento sobrescribe el primero.

## Angular

- Ruta protegida solo con el menú oculto y sin guarda.
- Un segundo interceptor, servicio de autenticación o layout.
- URL de la API escrita en un componente.
- Formulario template-driven donde se requieren Reactive Forms.
- El token se envía a dominios externos.
- Gráficos con datos simulados presentados como reales.

## Proceso

- La PR no apunta a `develop` o no enlaza su issue (`Closes #NN`).
- Cambios en archivos de otro integrante sin coordinación visible.
- Cambios de versión de dependencias sin justificar.
- Falta la exportación de IA cuando se usó IA.
