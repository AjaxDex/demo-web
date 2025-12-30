const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt'); // Para encriptar contraseñas
const jwt = require('jsonwebtoken'); // Para manejar sesiones
const multer = require('multer'); // Para subir fotos

const app = express();
const PORT = process.env.PORT || 3001;
const SECRET_KEY = 'secreto_del_proyecto_ods'; // Cambia esto en producción

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// --- CONFIGURACIÓN DE CARPETA DE IMÁGENES ---
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir);
}
// Servir la carpeta uploads para que las fotos sean visibles desde el navegador/app
app.use('/uploads', express.static(uploadDir));

// --- CONFIGURACIÓN DE MULTER (Subida de fotos) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Nombre único: fecha + extensión original (ej: 123456789.jpg)
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// --- BASE DE DATOS E INICIALIZACIÓN ---
const dbPath = path.join(__dirname, 'database', 'denuncias.db');
const schemaPath = path.join(__dirname, 'database', 'schema.sql');

// Función robusta para inicializar la BD (Restaurada del código original)
function initDatabase() {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(dbPath, (err) => {
            if (err) return reject(err);
            console.log('Conectado a SQLite.');
            
            // Si existe el schema, intentamos ejecutarlo para asegurar que existan las tablas
            if (fs.existsSync(schemaPath)) {
                const schema = fs.readFileSync(schemaPath, 'utf8');
                db.exec(schema, (err) => {
                    if (err) {
                        // Ignoramos error si tablas ya existen
                        if (!err.message.includes('already exists')) {
                            console.warn('Advertencia al cargar schema:', err.message);
                        }
                    } else {
                        console.log('Schema verificado/cargado correctamente.');
                    }
                    resolve(db);
                });
            } else {
                console.log('No se encontró schema.sql, asumiendo base de datos existente.');
                resolve(db);
            }
        });
    });
}

let db;
// Iniciamos la BD antes de arrancar el servidor
initDatabase().then(database => {
    db = database;
    app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
}).catch(err => {
    console.error('Error crítico al iniciar BD:', err);
});


// --- UTILIDADES DE CONSULTA (Promesas para código más limpio) ---
const runQuery = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) { err ? reject(err) : resolve({ id: this.lastID, changes: this.changes }); });
});
const getQuery = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => { err ? reject(err) : resolve(row); });
});
const allQuery = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => { err ? reject(err) : resolve(rows); });
});

// --- MIDDLEWARE DE SEGURIDAD (JWT) ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"
    if (!token) return res.status(401).json({ error: 'Token requerido' });
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Token inválido o expirado' });
        req.user = user;
        next();
    });
};

// ==========================================
// RUTAS DE LA API
// ==========================================

// --- 1. AUTENTICACIÓN ---

// Registro de usuarios
app.post('/api/auth/register', async (req, res) => {
    try {
        const { nombre, email, password, tipo_usuario } = req.body;
        // Validación básica
        if (!nombre || !email || !password) return res.status(400).json({ error: 'Faltan datos' });
        
        // Encriptar contraseña
        const hashedPassword = await bcrypt.hash(password, 10);
        
        try {
            await runQuery(
                'INSERT INTO Usuario (nombre, email, contrasena, tipo_usuario) VALUES (?, ?, ?, ?)',
                [nombre, email, hashedPassword, tipo_usuario || 'ciudadano']
            );
            res.status(201).json({ message: 'Usuario registrado con éxito' });
        } catch (err) {
            if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'El email ya está registrado' });
            throw err;
        }
    } catch (error) {
        res.status(500).json({ error: 'Error en el servidor: ' + error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await getQuery('SELECT * FROM Usuario WHERE email = ?', [email]);
        
        if (!user) return res.status(400).json({ error: 'Usuario no encontrado' });
        
        // Comparar contraseñas
        const match = await bcrypt.compare(password, user.contrasena);
        if (!match) return res.status(403).json({ error: 'Contraseña incorrecta' });

        // Generar Token
        const token = jwt.sign(
            { id: user.id_usuario, role: user.tipo_usuario, name: user.nombre }, 
            SECRET_KEY, 
            { expiresIn: '8h' }
        );

        res.json({ 
            token, 
            user: { id: user.id_usuario, nombre: user.nombre, role: user.tipo_usuario } 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- 2. DENUNCIAS ---

// Obtener todas las denuncias (Público)
app.get('/api/denuncias', async (req, res) => {
    try {
        const denuncias = await allQuery(`
            SELECT id_denuncia as id, descripcion, estado, fecha_denuncia as fecha, 
                   latitud, longitud, foto_ruta, tipo_incidencia as tipo
            FROM Denuncia
            ORDER BY fecha_denuncia DESC
        `);

        // Procesar resultados para agregar URL de foto y seguimientos
        const resultadoCompleto = await Promise.all(denuncias.map(async (d) => {
            const denunciaObj = {
                ...d,
                foto_url: d.foto_ruta ? `http://localhost:${PORT}${d.foto_ruta}` : null,
                ubicacion: (d.latitud && d.longitud) ? 'Con ubicación' : 'Sin ubicación'
            };
            
            // Obtener sus seguimientos
            const seguimientos = await allQuery(`
                SELECT s.id_seguimiento as id, s.comentario, s.fecha_actualizacion as fecha, u.nombre as autoridad
                FROM Seguimiento s
                JOIN Usuario u ON s.id_autoridad = u.id_usuario
                WHERE s.id_denuncia = ?
                ORDER BY s.fecha_actualizacion ASC
            `, [d.id]);
            
            denunciaObj.seguimientos = seguimientos;
            return denunciaObj;
        }));

        res.json(resultadoCompleto);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// [RESTAURADO] Obtener una sola denuncia por ID (Público)
app.get('/api/denuncias/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const d = await getQuery(`
            SELECT id_denuncia as id, descripcion, estado, fecha_denuncia as fecha, 
                   latitud, longitud, foto_ruta, tipo_incidencia as tipo
            FROM Denuncia WHERE id_denuncia = ?
        `, [id]);

        if (!d) return res.status(404).json({ error: 'Denuncia no encontrada' });

        const seguimientos = await allQuery(`
            SELECT s.id_seguimiento as id, s.comentario, s.fecha_actualizacion as fecha, u.nombre as autoridad
            FROM Seguimiento s
            JOIN Usuario u ON s.id_autoridad = u.id_usuario
            WHERE s.id_denuncia = ?
            ORDER BY s.fecha_actualizacion ASC
        `, [id]);

        res.json({
            ...d,
            foto_url: d.foto_ruta ? `http://localhost:${PORT}${d.foto_ruta}` : null,
            seguimientos: seguimientos || []
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Crear Denuncia (Requiere Token + Foto opcional)
app.post('/api/denuncias', authenticateToken, upload.single('foto'), async (req, res) => {
    try {
        const { descripcion, latitud, longitud, tipo_incidencia } = req.body;
        const fotoPath = req.file ? `/uploads/${req.file.filename}` : null;
        
        // Coordenadas por defecto (Plaza de Armas Cusco) si no se envían
        const lat = latitud || -13.5167;
        const lon = longitud || -71.9781;

        if (!descripcion || !tipo_incidencia) {
            return res.status(400).json({ error: 'Faltan campos descripción o tipo' });
        }

        const result = await runQuery(`
            INSERT INTO Denuncia (id_usuario, descripcion, latitud, longitud, tipo_incidencia, estado, foto_ruta)
            VALUES (?, ?, ?, ?, ?, 'pendiente', ?)
        `, [req.user.id, descripcion, lat, lon, tipo_incidencia, fotoPath]);

        // Crear seguimiento automático de inicio
        await runQuery(`
            INSERT INTO Seguimiento (id_denuncia, id_autoridad, comentario)
            VALUES (?, ?, ?)
        `, [result.id, req.user.id, 'Denuncia recibida y registrada en el sistema.']);

        res.status(201).json({ message: 'Denuncia creada', id: result.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al crear la denuncia' });
    }
});

// Actualizar Estado (Solo Autoridades)
app.put('/api/denuncias/:id/estado', authenticateToken, async (req, res) => {
    // Validar Rol
    if (req.user.role !== 'autoridad') {
        return res.status(403).json({ error: 'No tienes permiso (Solo autoridades)' });
    }

    try {
        const { id } = req.params;
        const { estado, comentario } = req.body;
        
        if (!['pendiente', 'en_proceso', 'resuelta'].includes(estado)) {
            return res.status(400).json({ error: 'Estado inválido' });
        }

        await runQuery('UPDATE Denuncia SET estado = ? WHERE id_denuncia = ?', [estado, id]);

        if (comentario) {
            await runQuery(`
                INSERT INTO Seguimiento (id_denuncia, id_autoridad, comentario)
                VALUES (?, ?, ?)
            `, [id, req.user.id, comentario]);
        }

        res.json({ message: 'Estado actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- 3. ESTADÍSTICAS ---

app.get('/api/estadisticas', async (req, res) => {
    try {
        // Consultas directas para asegurar consistencia
        const total = (await getQuery('SELECT COUNT(*) as c FROM Denuncia')).c;
        const pendientes = (await getQuery("SELECT COUNT(*) as c FROM Denuncia WHERE estado='pendiente'")).c;
        const enProceso = (await getQuery("SELECT COUNT(*) as c FROM Denuncia WHERE estado='en_proceso'")).c;
        const resueltas = (await getQuery("SELECT COUNT(*) as c FROM Denuncia WHERE estado='resuelta'")).c;
        
        res.json({ total, pendientes, enProceso, resueltas });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});