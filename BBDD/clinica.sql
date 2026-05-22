-- =============================================
-- Base de datos: clinica  (PostgreSQL)
-- Datos de prueba - ejecutar DESPUÉS de arrancar
-- el backend (Sequelize crea las tablas al inicio)
--
-- Uso: psql -U clinica_user -d clinica -h localhost -f BBDD/clinica.sql
-- =============================================

-- =============================================
-- DATOS DE PRUEBA
-- Contraseñas: todas son "password123"
-- Hash bcrypt (10 rondas)
-- =============================================

INSERT INTO usuarios (nombre, apellidos, email, contrasena, rol, especialidad) VALUES
('Admin',    'Principal',      'admin@clinica.com',          '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq', 'admin',         NULL),
('Carlos',   'Martínez López', 'carlos.martinez@clinica.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq', 'medico',        'Medicina General'),
('Ana',      'García Ruiz',    'ana.garcia@clinica.com',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq', 'medico',        'Cardiología'),
('Laura',    'Fernández Díaz', 'laura.fernandez@clinica.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq', 'recepcionista', NULL)
ON CONFLICT (email) DO NOTHING;

INSERT INTO pacientes (nombre, apellidos, dni, fecha_nacimiento, telefono, email, direccion) VALUES
('Manuel',  'Rodríguez García', '12345678A', '1975-03-22', '612345678', 'manuel.rodriguez@email.com',  'Calle Mayor 12, Madrid'),
('Pilar',   'López Sánchez',    '23456789B', '1982-07-11', '623456789', 'pilar.lopez@email.com',       'Av. Constitución 5, Sevilla'),
('Javier',  'Moreno Torres',    '34567890C', '1990-01-30', '634567890', 'javier.moreno@email.com',     'C/ Real 8, Barcelona'),
('Carmen',  'Jiménez Vega',     '45678901D', '1968-11-05', '645678901', 'carmen.jimenez@email.com',    'Plaza España 3, Valencia'),
('Antonio', 'Hernández Ruiz',   '56789012E', '1955-09-18', '656789012', 'antonio.hernandez@email.com', 'C/ Cervantes 21, Zaragoza')
ON CONFLICT (dni) DO NOTHING;

INSERT INTO citas (paciente_id, medico_id, fecha, hora_inicio, hora_fin, estado, motivo) VALUES
(1, 2, CURRENT_DATE,                      '09:00:00', '09:30:00', 'pendiente',  'Revisión anual'),
(2, 2, CURRENT_DATE,                      '09:30:00', '10:00:00', 'pendiente',  'Dolor de cabeza persistente'),
(3, 3, CURRENT_DATE,                      '10:00:00', '10:30:00', 'en_curso',   'Electrocardiograma de control'),
(4, 2, CURRENT_DATE,                      '11:00:00', '11:30:00', 'finalizada', 'Seguimiento tensión arterial'),
(5, 3, CURRENT_DATE,                      '12:00:00', '12:30:00', 'cancelada',  'Consulta rutinaria'),
(1, 3, CURRENT_DATE + INTERVAL '1 day',   '09:00:00', '09:30:00', 'pendiente',  'Revisión cardiológica');
