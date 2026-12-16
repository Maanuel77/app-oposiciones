-- =============================================================================
-- Datos de prueba SOLO para el perfil dev (H2 en memoria).
-- Se ejecuta en cada arranque, tras crear el esquema con Hibernate.
-- En prod no se carga (spring.sql.init.mode=never).
--
-- TODO: añadir INSERTs cuando existan las entidades, por ejemplo:
--   - usuarios (un ADMIN y un USER; contraseñas con hash BCrypt, nunca en claro)
--   - tests con sus etiquetas
--   - preguntas y respuestas
--   - algún intento de ejemplo para probar las estadísticas
-- =============================================================================

-- [IA] Archivo completo generado con IA

INSERT INTO users (nombre, email, password_hash, rol, activo, fecha_registro)
VALUES ('Admin Oposiciones', 'admin@opos.es', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'ADMIN', true, CURRENT_TIMESTAMP);

INSERT INTO users (nombre, email, password_hash, rol, activo, fecha_registro)
VALUES ('Javier Opositor', 'javier@opos.es', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'USER', true, CURRENT_TIMESTAMP);

INSERT INTO users (nombre, email, password_hash, rol, activo, fecha_registro)
VALUES ('Laura Alumna', 'laura@opos.es', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'USER', true, CURRENT_TIMESTAMP);
