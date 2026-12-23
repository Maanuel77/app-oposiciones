# Banco de preguntas

Las preguntas se guardan independientemente del test. `test_pregunta` conserva la puntuación y el orden de cada asignación. Una pregunta puede figurar en varios tests.

## Decisiones

- Al borrar una pregunta se archiva y se retira de los tests activos. Los intentos conservan la pregunta original, sus respuestas y la puntuación máxima del intento, siguiendo D-09.
- Al editar una pregunta se archiva la versión anterior y se sustituyen sus asignaciones por la nueva versión. Los intentos anteriores mantienen la versión original, siguiendo D-10.
- Las etiquetas de preguntas existentes se inicializan como MEDIO durante la migración. Pueden editarse después.
- La asignación de varias preguntas admite `POST /api/tests/{id}/preguntas/lote` con una lista de objetos. La ruta singular recibe un objeto.

## Base de datos existente

El proyecto utiliza Hibernate `ddl-auto`. Para PostgreSQL existente, preparar una copia de seguridad, detener la API y revisar y ejecutar una sola vez `docs/migrations/2026-12-21-banco-preguntas-postgresql.sql` antes de iniciar la nueva versión. La migración se detiene si encuentra preguntas cuyo test carece de propietario. Esas filas requieren una asignación válida previa. No se ha ejecutado la migración sobre una base de producción.

En desarrollo, la base H2 temporal se reconstruye con `data.sql`.
El perfil dev carga además `data-practica.sql` con cinco tests de diez preguntas sobre ofimática, programación, bases de datos, hardware y sistemas operativos. Cada test suma 13 puntos.

## Comprobación manual

1. Abrir el banco y crear una pregunta con dos opciones y una correcta.
2. Crear un test y añadir la pregunta desde su edición. Cambiar sus puntos y su posición.
3. Añadir la misma pregunta a otro test con una puntuación diferente.
4. Quitarla de un test y comprobar que permanece en el banco y en el otro test.
5. Realizar un intento, editar o archivar la pregunta y consultar el intento anterior.

## Permisos

Siguiendo D-13, solo el propietario o un ADMIN puede ver las soluciones, editar o borrar una pregunta y gestionar las asignaciones de un test. En los demás casos la API responde 403 con Problem Details.

- El banco (`GET /api/preguntas`) muestra a un USER sus preguntas y a un ADMIN todas.
- Un USER solo puede asignar a sus tests preguntas propias. Si pudiera asignar una ajena, vería su solución.
- `GET /api/tests/{id}/questions/exam` sigue abierto a cualquier usuario autenticado y no incluye las soluciones.
