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

-- 2. ETIQUETAS Y TESTS (Daniel)
-- Etiquetas y tests de ejemplo del bloque de Daniel. Las referencias se resuelven
-- por nombre, no por IDs generados, para mantener el bloque idempotente.
INSERT INTO etiquetas (nombre, color)
SELECT 'Fácil', '#2E7D32'
WHERE NOT EXISTS (SELECT 1 FROM etiquetas WHERE nombre = 'Fácil');

INSERT INTO etiquetas (nombre, color)
SELECT 'Medio', '#C28A21'
WHERE NOT EXISTS (SELECT 1 FROM etiquetas WHERE nombre = 'Medio');

INSERT INTO etiquetas (nombre, color)
SELECT 'Difícil', '#C0392B'
WHERE NOT EXISTS (SELECT 1 FROM etiquetas WHERE nombre = 'Difícil');

INSERT INTO etiquetas (nombre, color)
SELECT 'Simulacro', '#5B5DAA'
WHERE NOT EXISTS (SELECT 1 FROM etiquetas WHERE nombre = 'Simulacro');

INSERT INTO etiquetas (nombre, color)
SELECT 'Constitución', '#3A78A1'
WHERE NOT EXISTS (SELECT 1 FROM etiquetas WHERE nombre = 'Constitución');

INSERT INTO etiquetas (nombre, color)
SELECT 'Régimen Local', '#9A7B3A'
WHERE NOT EXISTS (SELECT 1 FROM etiquetas WHERE nombre = 'Régimen Local');

INSERT INTO etiquetas (nombre, color)
SELECT 'Función Pública', '#7A5AA6'
WHERE NOT EXISTS (SELECT 1 FROM etiquetas WHERE nombre = 'Función Pública');

INSERT INTO test (nombre, descripcion, tiempo_limite_minutos, activo, fecha_creacion, usuario_id)
SELECT 'Junta de Andalucía — Auxiliar Administrativo OEP',
       'Metadatos de práctica de nivel inicial para completar con preguntas del banco.',
       30, TRUE, CURRENT_TIMESTAMP, (SELECT id FROM users WHERE email = 'admin@opos.es')
WHERE NOT EXISTS (SELECT 1 FROM test WHERE nombre = 'Junta de Andalucía — Auxiliar Administrativo OEP');

INSERT INTO test (nombre, descripcion, tiempo_limite_minutos, activo, fecha_creacion, usuario_id)
SELECT 'Junta de Andalucía — Administrativo C1 Simulacro',
       'Metadatos de simulacro de nivel intermedio para completar con preguntas del banco.',
       60, TRUE, CURRENT_TIMESTAMP, (SELECT id FROM users WHERE email = 'admin@opos.es')
WHERE NOT EXISTS (SELECT 1 FROM test WHERE nombre = 'Junta de Andalucía — Administrativo C1 Simulacro');

INSERT INTO test (nombre, descripcion, tiempo_limite_minutos, activo, fecha_creacion, usuario_id)
SELECT 'Junta de Andalucía — Función Pública Avanzado',
       'Metadatos de práctica avanzada para completar con preguntas del banco.',
       45, TRUE, CURRENT_TIMESTAMP, (SELECT id FROM users WHERE email = 'admin@opos.es')
WHERE NOT EXISTS (SELECT 1 FROM test WHERE nombre = 'Junta de Andalucía — Función Pública Avanzado');

INSERT INTO tests_etiquetas (test_id, etiqueta_id)
SELECT t.id, e.id FROM test t CROSS JOIN etiquetas e
WHERE t.nombre = 'Junta de Andalucía — Auxiliar Administrativo OEP' AND e.nombre IN ('Fácil', 'Constitución')
  AND NOT EXISTS (SELECT 1 FROM tests_etiquetas te WHERE te.test_id = t.id AND te.etiqueta_id = e.id);

INSERT INTO tests_etiquetas (test_id, etiqueta_id)
SELECT t.id, e.id FROM test t CROSS JOIN etiquetas e
WHERE t.nombre = 'Junta de Andalucía — Administrativo C1 Simulacro' AND e.nombre IN ('Medio', 'Simulacro', 'Régimen Local')
  AND NOT EXISTS (SELECT 1 FROM tests_etiquetas te WHERE te.test_id = t.id AND te.etiqueta_id = e.id);

INSERT INTO tests_etiquetas (test_id, etiqueta_id)
SELECT t.id, e.id FROM test t CROSS JOIN etiquetas e
WHERE t.nombre = 'Junta de Andalucía — Función Pública Avanzado' AND e.nombre IN ('Difícil', 'Función Pública')
  AND NOT EXISTS (SELECT 1 FROM tests_etiquetas te WHERE te.test_id = t.id AND te.etiqueta_id = e.id);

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

INSERT INTO pregunta (enunciado, etiqueta, explicacion, propietario_id)
SELECT 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?',
       'FACIL',
       'El artículo 143.3 de la Constitución permite reiterarla pasados cinco años.',
       t.usuario_id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.propietario_id = t.usuario_id
        AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  );

INSERT INTO test_pregunta (test_id, pregunta_id, puntuacion, orden)
SELECT t.id, p.id, 0.50, 0 FROM test t JOIN pregunta p ON p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local' AND NOT EXISTS (
    SELECT 1 FROM test_pregunta a WHERE a.test_id = t.id AND a.pregunta_id = p.id);

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Tres años', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Tres años');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Cuatro años', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Cuatro años');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Cinco años', TRUE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Cinco años');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Siete años', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Siete años');

INSERT INTO pregunta (enunciado, etiqueta, explicacion, propietario_id)
SELECT '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?',
       'MEDIO',
       'La Administración de Justicia figura entre las competencias exclusivas del Estado.',
       t.usuario_id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.propietario_id = t.usuario_id
        AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  );

INSERT INTO test_pregunta (test_id, pregunta_id, puntuacion, orden)
SELECT t.id, p.id, 0.75, 1 FROM test t JOIN pregunta p ON p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local' AND NOT EXISTS (
    SELECT 1 FROM test_pregunta a WHERE a.test_id = t.id AND a.pregunta_id = p.id);

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Montes y aprovechamientos forestales', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Montes y aprovechamientos forestales');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Ferias interiores', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Ferias interiores');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Administración de Justicia', TRUE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Administración de Justicia');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Sanidad e higiene', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Sanidad e higiene');

INSERT INTO pregunta (enunciado, etiqueta, explicacion, propietario_id)
SELECT 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?',
       'DIFICIL',
       'La provincia y la isla en los archipiélagos balear y canario son entidades locales territoriales.',
       t.usuario_id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.propietario_id = t.usuario_id
        AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  );

INSERT INTO test_pregunta (test_id, pregunta_id, puntuacion, orden)
SELECT t.id, p.id, 1.00, 2 FROM test t JOIN pregunta p ON p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local' AND NOT EXISTS (
    SELECT 1 FROM test_pregunta a WHERE a.test_id = t.id AND a.pregunta_id = p.id);

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'La provincia, la ciudad y la comarca', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'La provincia, la ciudad y la comarca');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'El municipio, las mancomunidades y los cabildos', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'El municipio, las mancomunidades y los cabildos');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'El municipio, la ciudad y la provincia', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'El municipio, la ciudad y la provincia');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'La provincia y la isla en los archipiélagos balear y canario', TRUE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'La provincia y la isla en los archipiélagos balear y canario');

INSERT INTO pregunta (enunciado, etiqueta, explicacion, propietario_id)
SELECT 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)',
       'SIMULACRO',
       'El artículo 1.1 define a España como un Estado social y democrático de Derecho.',
       t.usuario_id
FROM test t
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
  AND NOT EXISTS (
      SELECT 1 FROM pregunta p
      WHERE p.propietario_id = t.usuario_id
        AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  );

INSERT INTO test_pregunta (test_id, pregunta_id, puntuacion, orden)
SELECT t.id, p.id, 1.50, 3 FROM test t JOIN pregunta p ON p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
WHERE t.nombre = 'Test de ejemplo: Constitución y Régimen Local' AND NOT EXISTS (
    SELECT 1 FROM test_pregunta a WHERE a.test_id = t.id AND a.pregunta_id = p.id);

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Social', TRUE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Social');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Democrático', TRUE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Democrático');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'De Derecho', TRUE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'De Derecho');

INSERT INTO respuesta (texto, es_correcta, pregunta_id)
SELECT 'Federal', FALSE, p.id
FROM pregunta p
WHERE p.propietario_id IN (SELECT usuario_id FROM test WHERE nombre = 'Test de ejemplo: Constitución y Régimen Local')
  AND p.enunciado = 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)'
  AND NOT EXISTS (SELECT 1 FROM respuesta r WHERE r.pregunta_id = p.id AND r.texto = 'Federal');


-- 4. INTENTOS / REALIZACIONES (Manuel)
-- Historial de demostración de javier@opos.es sobre el test de ejemplo del bloque 3
-- (8 intentos entre el 19/10/2026 y el 15/12/2026). Alimenta desde el arranque los gráficos
-- de actividad, precisión y evolución.
--
-- Referencias estables, sin ids: el usuario se busca por email, el test por nombre, cada
-- intento por (usuario, test, fecha_realizacion) con fechas fijas, la pregunta por su
-- enunciado y la opción por su texto. Cada INSERT comprueba que la fila no exista, así que
-- repetir el bloque sobre la misma base no duplica filas.
--
-- Corrección según D-01: una pregunta solo se acierta si lo marcado coincide exactamente con
-- el conjunto de correctas; entonces suma su puntuación (0,50 / 0,75 / 1,00 / 1,50; máximo 3,75)
-- y, si no, 0. La nota es puntuación obtenida * 10 / 3,75, redondeada a 2 decimales (HALF_UP).
-- Las fechas están en UTC. El test dura 10 minutos (600 s) y ningún intento lo supera.
--
--  nº  fecha         seg  P1 P2 P3 P4   puntos  nota   qué ocurre
--   1  19/10 17:45   590  ✗  ✓  ✗  ✗    0,75    2,00  primer intento; P4 con una incorrecta marcada
--   2  27/10 19:10   575  ✓  ✗  ✗  ✗    0,50    1,33  P4 incompleta (2 de 3 correctas): no hay aciertos parciales
--   3  04/11 18:30   560  ✓  ✓  ✗  ✗    1,25    3,33  P4 con las 4 opciones marcadas
--   4  12/11 20:05   545  ✓  ✓  ✓  ✗    2,25    6,00  P4 en blanco (selección sin opciones)
--   5  20/11 18:20   520  ✗  ✓  ✓  ✓    3,25    8,67  primera P4 multirrespuesta acertada
--   6  28/11 11:40   560  ✓  ✗  ✓  ✓    3,00    8,00  baja un poco
--   7  07/12 19:00   470  ✓  ✓  ✓  ✗    2,25    6,00  P4 incompleta otra vez
--   8  15/12 18:15   415  ✓  ✓  ✓  ✓    3,75   10,00  todo correcto

-- 4.1 Intentos
INSERT INTO realizacion_test (fecha_realizacion, tiempo_empleado_segundos, puntuacion_obtenida, puntuacion_maxima, nota_sobre_diez, usuario_id, test_id)
SELECT v.fecha, v.segundos, v.obtenida, v.maxima, v.nota, u.id, t.id
FROM (VALUES
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 590, 0.75, 3.75,  2.00),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 575, 0.50, 3.75,  1.33),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 560, 1.25, 3.75,  3.33),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 545, 2.25, 3.75,  6.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 520, 3.25, 3.75,  8.67),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 560, 3.00, 3.75,  8.00),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 470, 2.25, 3.75,  6.00),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 415, 3.75, 3.75, 10.00)
) AS v(fecha, segundos, obtenida, maxima, nota)
JOIN users u ON u.email = 'javier@opos.es'
JOIN test t ON t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
WHERE NOT EXISTS (
    SELECT 1 FROM realizacion_test r
    WHERE r.usuario_id = u.id AND r.test_id = t.id AND r.fecha_realizacion = v.fecha
);

-- 4.2 Una selección por pregunta e intento (P4 en blanco en el intento 4 también tiene fila)
INSERT INTO respuesta_seleccionada (realizacion_id, pregunta_id, acertada, puntos_obtenidos, puntuacion_maxima)
SELECT r.id, p.id, s.acertada, s.puntos, tp.puntuacion
FROM (VALUES
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P1', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P2', TRUE,  0.75),
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P3', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P4', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P1', TRUE,  0.50),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P2', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P3', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P4', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P1', TRUE,  0.50),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P2', TRUE,  0.75),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P3', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P4', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 'P1', TRUE,  0.50),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 'P2', TRUE,  0.75),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 'P3', TRUE,  1.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 'P4', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P1', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P2', TRUE,  0.75),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P3', TRUE,  1.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P4', TRUE,  1.50),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P1', TRUE,  0.50),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P2', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P3', TRUE,  1.00),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P4', TRUE,  1.50),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P1', TRUE,  0.50),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P2', TRUE,  0.75),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P3', TRUE,  1.00),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P4', FALSE, 0.00),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P1', TRUE,  0.50),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P2', TRUE,  0.75),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P3', TRUE,  1.00),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P4', TRUE,  1.50)
) AS s(fecha, pregunta, acertada, puntos)
JOIN (VALUES
    ('P1', 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'),
    ('P2', '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'),
    ('P3', 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'),
    ('P4', 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)')
) AS k(pregunta, enunciado) ON k.pregunta = s.pregunta
JOIN users u ON u.email = 'javier@opos.es'
JOIN test t ON t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
JOIN realizacion_test r ON r.usuario_id = u.id AND r.test_id = t.id AND r.fecha_realizacion = s.fecha
JOIN test_pregunta tp ON tp.test_id = t.id
JOIN pregunta p ON p.id = tp.pregunta_id AND p.enunciado = k.enunciado
WHERE NOT EXISTS (
    SELECT 1 FROM respuesta_seleccionada x
    WHERE x.realizacion_id = r.id AND x.pregunta_id = p.id
);

-- 4.3 Opciones marcadas en cada selección (letras A-D = orden de las opciones de cada pregunta
-- en el bloque 3; correctas: P1 C, P2 C, P3 D, P4 A+B+C)
INSERT INTO respuesta_seleccionada_respuesta (respuesta_seleccionada_id, respuesta_id)
SELECT rs.id, resp.id
FROM (VALUES
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P1', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P2', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P3', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P4', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-10-19 17:45:00+00', 'P4', 'D'),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P1', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P2', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P3', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P4', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-10-27 19:10:00+00', 'P4', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P1', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P2', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P3', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P4', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P4', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P4', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-04 18:30:00+00', 'P4', 'D'),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 'P1', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 'P2', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-12 20:05:00+00', 'P3', 'D'),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P1', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P2', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P3', 'D'),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P4', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P4', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-11-20 18:20:00+00', 'P4', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P1', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P2', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P3', 'D'),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P4', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P4', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-11-28 11:40:00+00', 'P4', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P1', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P2', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P3', 'D'),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P4', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-12-07 19:00:00+00', 'P4', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P1', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P2', 'C'),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P3', 'D'),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P4', 'A'),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P4', 'B'),
    (TIMESTAMP WITH TIME ZONE '2026-12-15 18:15:00+00', 'P4', 'C')
) AS o(fecha, pregunta, letra)
JOIN (VALUES
    ('P1', 'Si la iniciativa autonómica no prospera, ¿cuándo puede volver a plantearse?'),
    ('P2', '¿Qué materia no puede ser asumida como competencia autonómica conforme a la Constitución?'),
    ('P3', 'Según el artículo 3 de la Ley 7/1985, ¿qué entidades son territoriales?'),
    ('P4', 'Según el artículo 1.1 de la Constitución, ¿qué rasgos definen al Estado español? (Selecciona todos los correctos)')
) AS k(pregunta, enunciado) ON k.pregunta = o.pregunta
JOIN (VALUES
    ('P1', 'A', 'Tres años'),
    ('P1', 'B', 'Cuatro años'),
    ('P1', 'C', 'Cinco años'),
    ('P1', 'D', 'Siete años'),
    ('P2', 'A', 'Montes y aprovechamientos forestales'),
    ('P2', 'B', 'Ferias interiores'),
    ('P2', 'C', 'Administración de Justicia'),
    ('P2', 'D', 'Sanidad e higiene'),
    ('P3', 'A', 'La provincia, la ciudad y la comarca'),
    ('P3', 'B', 'El municipio, las mancomunidades y los cabildos'),
    ('P3', 'C', 'El municipio, la ciudad y la provincia'),
    ('P3', 'D', 'La provincia y la isla en los archipiélagos balear y canario'),
    ('P4', 'A', 'Social'),
    ('P4', 'B', 'Democrático'),
    ('P4', 'C', 'De Derecho'),
    ('P4', 'D', 'Federal')
) AS l(pregunta, letra, texto) ON l.pregunta = o.pregunta AND l.letra = o.letra
JOIN users u ON u.email = 'javier@opos.es'
JOIN test t ON t.nombre = 'Test de ejemplo: Constitución y Régimen Local'
JOIN realizacion_test r ON r.usuario_id = u.id AND r.test_id = t.id AND r.fecha_realizacion = o.fecha
JOIN test_pregunta tp ON tp.test_id = t.id
JOIN pregunta p ON p.id = tp.pregunta_id AND p.enunciado = k.enunciado
JOIN respuesta_seleccionada rs ON rs.realizacion_id = r.id AND rs.pregunta_id = p.id
JOIN respuesta resp ON resp.pregunta_id = p.id AND resp.texto = l.texto
WHERE NOT EXISTS (
    SELECT 1 FROM respuesta_seleccionada_respuesta x
    WHERE x.respuesta_seleccionada_id = rs.id AND x.respuesta_id = resp.id
);

UPDATE test SET calificacion_maxima = COALESCE((SELECT SUM(a.puntuacion) FROM test_pregunta a WHERE a.test_id = test.id), 0);
