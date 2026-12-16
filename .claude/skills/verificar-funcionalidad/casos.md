# Batería de casos de verificación

Elige solo los bloques que afectan al cambio. Cada caso indica qué observar.

## Acción nueva de la API

- [ ] Petición correcta: estado esperado (200/201/204) y **cuerpo** con el DTO acordado (sin entidades anidadas, sin `passwordHash`, sin `esCorrecta` en el examen).
- [ ] Entrada inválida (campo vacío, formato, DTO anidado inválido): 400 Problem Details con los errores de campo.
- [ ] Sin token: 401 Problem Details.
- [ ] Token de USER en una acción de ADMIN: 403 Problem Details.
- [ ] Recurso inexistente: 404 Problem Details.

## Recursos de un usuario (intentos, perfil, estadísticas)

- [ ] El USER A accede a lo suyo.
- [ ] El USER B intenta acceder a lo de A (por id en la URL): 403 o 404, según el contrato, y sin datos filtrados.
- [ ] ADMIN accede cuando el contrato lo permite (D-02).
- [ ] Las estadísticas de A no incluyen datos de B.

## JPA y paginación

- [ ] Las relaciones a uno son LAZY de verdad (revisar las anotaciones y el SQL).
- [ ] La conversión a DTO ocurre dentro de la transacción (sin `LazyInitializationException`).
- [ ] Listado con datos de **varias páginas** y relaciones múltiples: sin duplicados ni omisiones entre páginas, y `totalElements`/`totalPages` correctos.
- [ ] Número de consultas observado (log SQL). No afirmar «sin N+1» sin haberlo mirado.
- [ ] `fail_on_pagination_over_collection_fetch` sigue activo.

## Intentos y corrección (D-01)

- [ ] Pregunta de respuesta única acertada y fallada.
- [ ] Varias correctas, todas marcadas: acierto.
- [ ] Selección parcial (falta una correcta): no acierta.
- [ ] Selección extra (todas las correctas más una incorrecta): no acierta.
- [ ] Pregunta en blanco: cuenta como blanco, no como fallo, si así está acordado.
- [ ] Respuesta de otra pregunta u otro test: rechazada.
- [ ] Ids duplicados en la petición: rechazados o tratados según el contrato.
- [ ] Nota enviada por el cliente: ignorada, se calcula en el servidor.
- [ ] Segundo intento del mismo usuario y test: se crea otro intento y se conserva el primero.
- [ ] Las soluciones no llegan al cliente antes de entregar.

## Angular

- [ ] Formulario válido: envía y muestra el resultado.
- [ ] Formulario inválido: botón deshabilitado o errores por campo; no se envía.
- [ ] Error de la API (400/403/500): se muestra el mensaje de Problem Details, sin pantalla en blanco.
- [ ] URL directa a una ruta protegida sin sesión: redirige al login.
- [ ] URL directa a una ruta ADMIN con un USER: bloqueada.
- [ ] Menús y acciones según el rol.
- [ ] Estados vacío, de carga y de error.
- [ ] La cabecera `Authorization` solo va a la API.

## Entornos

- [ ] El build de dev y el de prod usan su environment (si se cambió la configuración).
- [ ] Prod con una base **aislada**: arranca sin semillas y los registros se conservan tras reiniciar. Nunca contra una base con datos reales.
