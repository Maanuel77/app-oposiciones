-- =============================================================================
-- Datos de prueba SOLO para el perfil dev (H2 en memoria).
-- Se ejecuta en cada arranque, tras crear el esquema con Hibernate.
-- En prod no se carga (spring.sql.init.mode=never).

-- Contraseña de desarrollo para los tres usuarios: password
-- =============================================================================

-- 1. USUARIOS (Javier)
-- [IA] Hash BCrypt de la contraseña de desarrollo "password".

INSERT INTO users (nombre, email, password_hash, rol, activo, fecha_registro)
VALUES ('Admin Oposiciones', 'admin@opos.es', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'ADMIN', true, CURRENT_TIMESTAMP);

INSERT INTO users (nombre, email, password_hash, rol, activo, fecha_registro)
VALUES ('Javier Opositor', 'javier@opos.es', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'USER', true, CURRENT_TIMESTAMP);

INSERT INTO users (nombre, email, password_hash, rol, activo, fecha_registro)
VALUES ('Laura Alumna', 'laura@opos.es', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'USER', true, CURRENT_TIMESTAMP);

-- 2. ETIQUETAS Y TESTS
-- 3. PREGUNTAS Y RESPUESTAS
-- 4. INTENTOS / REALIZACIONES


-- 3. PREGUNTAS Y RESPUESTAS (Miguel Angel)
-- Las tres primeras están adaptadas de las preguntas 1-3 del cuestionario oficial
-- C2.1000 OEP 2019/2020/2021. La plantilla oficial indica: 1:C, 2:C y 3:D.
-- Cuestionario y plantilla: https://www.juntadeandalucia.es/organismos/iaap/areas/empleo-publico/cuestionarios/detalle/13408.html
-- Pregunta 4 es una variante de práctica multirrespuesta basada en el art. 1.1 CE.
--
-- Test de demostración propio de este bloque. Se identifica por su nombre
-- ('Test de ejemplo: Constitución y Régimen Local'), no por su id, y las preguntas se enlazan a él de forma
-- explícita (nunca al "primer" test existente). Sin usuarios, etiquetas ni
-- intentos nuevos: el creador es el admin del bloque 1 si existe (si no, NULL).
-- Cada INSERT comprueba que la fila no exista, así que repetir el bloque sobre
-- la misma base no duplica filas.

INSERT INTO test (nombre, descripcion, tiempo_limite_minutos, activo, fecha_creacion, usuario_id)
SELECT 'Test de ejemplo: Constitución y Régimen Local',
       'Test de demostración con 4 preguntas de oposición: tres de respuesta única y una multirrespuesta.',
       10,
       TRUE,
       CURRENT_TIMESTAMP,
       (SELECT id FROM users WHERE email = 'admin@opos.es')
WHERE NOT EXISTS (SELECT 1 FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local');

INSERT INTO pregunta (enunciado, puntuacion, explicacion, test_id)
SELECT 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?',
       0.50,
       'El artículo 143.3 de la Constitución permite reiterarla pasados cinco años.',
       t.id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.test_id = t.id
        AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  );

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Tres años', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Tres años');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Cuatro años', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Cuatro años');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Cinco años', TRUE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Cinco años');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Siete años', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Siete años');

INSERT INTO pregunta (enunciado, puntuacion, explicacion, test_id)
SELECT '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?',
       0.75,
       'La Administración de Justicia figura entre las competencias exclusivas del Estado.',
       t.id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.test_id = t.id
        AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  );

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Montes y aprovechamientos forestales', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Montes y aprovechamientos forestales');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Ferias interiores', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Ferias interiores');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Administración de Justicia', TRUE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Administración de Justicia');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Sanidad e higiene', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Sanidad e higiene');

INSERT INTO pregunta (enunciado, puntuacion, explicacion, test_id)
SELECT 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?',
       1.00,
       'La provincia y la isla en los archipiélagos balear y canario son entidades locales territoriales.',
       t.id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.test_id = t.id
        AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  );

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'La provincia, la ciudad y la comarca', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'La provincia, la ciudad y la comarca');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'El municipio, las mancomunidades y los cabildos', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'El municipio, las mancomunidades y los cabildos');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'El municipio, la ciudad y la provincia', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'El municipio, la ciudad y la provincia');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'La provincia y la isla en los archipiélagos balear y canario', TRUE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'La provincia y la isla en los archipiélagos balear y canario');

INSERT INTO pregunta (enunciado, puntuacion, explicacion, test_id)
SELECT 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)',
       1.50,
       'El artículo 1.1 define a España como un Estado social y democrático de Derecho.',
       t.id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.test_id = t.id
        AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  );

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Social', TRUE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Social');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Democrático', TRUE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Democrático');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'De Derecho', TRUE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'De Derecho');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Federal', FALSE, p.id
FROM pregunta p
WHERE p.test_id IN (SELECT id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Federal');
