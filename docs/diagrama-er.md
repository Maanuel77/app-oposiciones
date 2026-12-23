# Diagrama entidad-relación

Modelo de la base de datos generado a partir de las entidades JPA de `backend/src/main/java`. GitHub muestra el diagrama directamente.

```mermaid
erDiagram
    USERS ||--o{ TEST : "crea"
    USERS ||--o{ PREGUNTA : "es propietario de"
    USERS ||--o{ REALIZACION_TEST : "realiza"
    TEST ||--o{ TEST_PREGUNTA : "contiene"
    PREGUNTA ||--o{ TEST_PREGUNTA : "se asigna en"
    PREGUNTA ||--|{ RESPUESTA : "ofrece"
    TEST ||--o{ TESTS_ETIQUETAS : "se clasifica con"
    ETIQUETAS ||--o{ TESTS_ETIQUETAS : "clasifica"
    TEST ||--o{ TEST_VERSION : "guarda versiones"
    TEST_VERSION ||--o{ TEST_VERSION_ETIQUETAS : "copia etiquetas"
    TEST ||--o{ REALIZACION_TEST : "se realiza en"
    TEST_VERSION |o--o{ REALIZACION_TEST : "versión realizada"
    REALIZACION_TEST ||--o{ RESPUESTA_SELECCIONADA : "incluye"
    PREGUNTA ||--o{ RESPUESTA_SELECCIONADA : "se responde en"
    RESPUESTA_SELECCIONADA ||--o{ RESPUESTA_SELECCIONADA_RESPUESTA : "marca"
    RESPUESTA ||--o{ RESPUESTA_SELECCIONADA_RESPUESTA : "es marcada en"

    USERS {
        bigint id PK
        varchar nombre
        varchar email UK
        varchar password_hash "BCrypt"
        varchar rol "USER o ADMIN"
        boolean activo
        timestamp fecha_registro
    }
    TEST {
        bigint id PK
        varchar nombre
        text descripcion
        integer tiempo_limite_minutos "nulo: sin límite"
        boolean activo
        integer version_actual
        timestamp fecha_creacion
        numeric calificacion_maxima
        bigint usuario_id FK
    }
    PREGUNTA {
        bigint id PK
        varchar enunciado
        varchar etiqueta "FACIL, MEDIO, DIFICIL o SIMULACRO"
        varchar explicacion
        boolean archivada "borrado lógico"
        bigint propietario_id FK
    }
    RESPUESTA {
        bigint id PK
        varchar texto
        boolean es_correcta
        bigint pregunta_id FK
    }
    TEST_PREGUNTA {
        bigint id PK
        bigint test_id FK "único junto a pregunta_id"
        bigint pregunta_id FK
        numeric puntuacion
        integer orden
    }
    ETIQUETAS {
        bigint id PK
        varchar nombre UK
        varchar color
    }
    TESTS_ETIQUETAS {
        bigint test_id PK, FK
        bigint etiqueta_id PK, FK
    }
    TEST_VERSION {
        bigint id PK
        bigint test_id FK "único junto a numero"
        integer numero
        varchar nombre
        varchar descripcion
        integer tiempo_limite_minutos
        timestamp creada_en
    }
    TEST_VERSION_ETIQUETAS {
        bigint version_id PK, FK
        integer orden PK
        bigint etiqueta_original_id
        varchar nombre_etiqueta
        varchar color_etiqueta
    }
    REALIZACION_TEST {
        bigint id PK
        timestamp fecha_realizacion
        integer tiempo_empleado_segundos
        numeric puntuacion_obtenida
        numeric puntuacion_maxima
        numeric nota_sobre_diez
        bigint usuario_id FK
        bigint test_id FK
        bigint test_version_id FK
    }
    RESPUESTA_SELECCIONADA {
        bigint id PK
        bigint realizacion_id FK "único junto a pregunta_id"
        bigint pregunta_id FK
        boolean acertada
        numeric puntos_obtenidos
        numeric puntuacion_maxima
    }
    RESPUESTA_SELECCIONADA_RESPUESTA {
        bigint respuesta_seleccionada_id PK, FK
        bigint respuesta_id PK, FK
    }
```

## Notas

- Una pregunta es independiente del test: `test_pregunta` guarda su puntuación y su orden en cada test. Ver [banco de preguntas](banco-preguntas.md).
- Un usuario puede realizar el mismo test varias veces: cada entrega es una fila de `realizacion_test`.
- `respuesta_seleccionada` tiene una fila por pregunta del test, también si se dejó en blanco. En las preguntas multirrespuesta puede tener varias opciones marcadas.
- Las preguntas se archivan en lugar de borrarse y los tests guardan versiones, para que el historial conserve lo que vio el alumno.
