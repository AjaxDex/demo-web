-- Base de datos para Plataforma de Denuncia Ciudadana
-- SQLite 3

-- Tabla Usuario
CREATE TABLE IF NOT EXISTS Usuario (
    id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    contrasena TEXT NOT NULL, -- Ahora guardará hashes de Bcrypt
    tipo_usuario TEXT NOT NULL CHECK(tipo_usuario IN ('ciudadano', 'autoridad')),
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla Denuncia
-- CAMBIO IMPORTANTE: 'foto_url' ahora es 'foto_ruta' para coincidir con tu Node.js
CREATE TABLE IF NOT EXISTS Denuncia (
    id_denuncia INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    descripcion TEXT NOT NULL,
    foto_ruta TEXT, 
    latitud REAL NOT NULL,
    longitud REAL NOT NULL,
    fecha_denuncia DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente', 'en_proceso', 'resuelta')),
    tipo_incidencia TEXT NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario) ON DELETE CASCADE
);

-- Tabla Seguimiento
CREATE TABLE IF NOT EXISTS Seguimiento (
    id_seguimiento INTEGER PRIMARY KEY AUTOINCREMENT,
    id_denuncia INTEGER NOT NULL,
    id_autoridad INTEGER NOT NULL,
    comentario TEXT NOT NULL,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_denuncia) REFERENCES Denuncia(id_denuncia) ON DELETE CASCADE,
    FOREIGN KEY (id_autoridad) REFERENCES Usuario(id_usuario) ON DELETE CASCADE
);

-- Tabla Estadistica (Opcional, tu backend calcula esto dinámicamente, pero se deja por estructura)
CREATE TABLE IF NOT EXISTS Estadistica (
    id_estadistica INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_incidencia TEXT NOT NULL UNIQUE,
    total_reportadas INTEGER DEFAULT 0,
    total_resueltas INTEGER DEFAULT 0,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_denuncia_usuario ON Denuncia(id_usuario);
CREATE INDEX IF NOT EXISTS idx_denuncia_estado ON Denuncia(estado);
CREATE INDEX IF NOT EXISTS idx_denuncia_tipo ON Denuncia(tipo_incidencia);
CREATE INDEX IF NOT EXISTS idx_seguimiento_denuncia ON Seguimiento(id_denuncia);
CREATE INDEX IF NOT EXISTS idx_usuario_tipo ON Usuario(tipo_usuario);

-- Trigger para actualizar estadísticas al insertar denuncia
CREATE TRIGGER IF NOT EXISTS actualizar_estadisticas_insert
AFTER INSERT ON Denuncia
BEGIN
    UPDATE Estadistica 
    SET total_reportadas = total_reportadas + 1,
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE tipo_incidencia = NEW.tipo_incidencia;
    
    INSERT INTO Estadistica (tipo_incidencia, total_reportadas, total_resueltas, fecha_actualizacion)
    SELECT NEW.tipo_incidencia, 1, 0, CURRENT_TIMESTAMP
    WHERE NOT EXISTS (SELECT 1 FROM Estadistica WHERE tipo_incidencia = NEW.tipo_incidencia);
END;

-- Trigger para actualizar estadísticas al cambiar estado a 'resuelta'
CREATE TRIGGER IF NOT EXISTS actualizar_estadisticas_resuelta
AFTER UPDATE OF estado ON Denuncia
WHEN NEW.estado = 'resuelta' AND OLD.estado != 'resuelta'
BEGIN
    UPDATE Estadistica 
    SET total_resueltas = total_resueltas + 1,
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE tipo_incidencia = NEW.tipo_incidencia;
END;

-- ==========================================
-- DATOS DE EJEMPLO (SEED DATA)
-- ==========================================

-- NOTA: Las contraseñas aquí son HASHES generados por Bcrypt.
-- Usuario 1 (Ciudadano) -> Email: juan@email.com / Password: 'password123'
-- Usuario 3 (Autoridad) -> Email: carlos@municipio.gob.pe / Password: 'admin123'

INSERT OR IGNORE INTO Usuario (id_usuario, nombre, email, contrasena, tipo_usuario) VALUES
(1, 'Juan Pérez', 'juan@email.com', '$2b$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOcd7LEdyUMUy', 'ciudadano'),
(2, 'María López', 'maria@email.com', '$2b$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOcd7LEdyUMUy', 'ciudadano'),
(3, 'Carlos Rojas', 'carlos@municipio.gob.pe', '$2b$10$8Fz.a/1jC.C1.C1.C1.C1.C1.C1.C1.C1.C1.C1.C1.C1.C1.', 'autoridad');

-- Nota: Para que el login funcione con Carlos, tendrás que crear un hash real o registrar uno nuevo,
-- pero el de Juan (id 1) funcionará con la contraseña 'password123'.

INSERT OR IGNORE INTO Denuncia (id_denuncia, id_usuario, descripcion, foto_ruta, latitud, longitud, tipo_incidencia, estado) VALUES
(1, 1, 'Bache grande en la Av. Sol', '/uploads/ejemplo_bache.jpg', -13.5170, -71.9785, 'Infraestructura Vial', 'pendiente'),
(2, 2, 'Basura acumulada en esquina', NULL, -13.5180, -71.9790, 'Residuos Sólidos', 'en_proceso'),
(3, 1, 'Semáforo dañado cruce principal', NULL, -13.5165, -71.9775, 'Señalización', 'resuelta');

INSERT OR IGNORE INTO Seguimiento (id_seguimiento, id_denuncia, id_autoridad, comentario) VALUES
(1, 2, 3, 'Cuadrilla asignada para recolección mañana'),
(2, 2, 3, 'Basura recogida exitosamente'),
(3, 3, 3, 'Denuncia recibida. Se asignará técnico para revisión.'),
(4, 3, 3, 'Técnico enviado a ubicación. Evaluando daños y repuestos necesarios.'),
(5, 3, 3, 'Semáforo reparado exitosamente. Todas las luces funcionando correctamente. Denuncia resuelta.');