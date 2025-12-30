const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Usuarios del sistema de autenticación
const AUTH_USERS = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    role: 'ADMINISTRADOR',
    nombre: 'Administrador',
    sede: 'Central'
  },
  {
    id: 2,
    username: 'usuario1',
    password: 'user123',
    role: 'USUARIO',
    nombre: 'Juan Pérez',
    sede: 'Cusco'
  },
  {
    id: 3,
    username: 'usuario2',
    password: 'user123',
    role: 'USUARIO',
    nombre: 'María García',
    sede: 'Arequipa'
  }
];

const dbPath = path.join(__dirname, 'database', 'denuncias.db');

console.log('Actualizando base de datos con usuarios del sistema de autenticación...');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al abrir la base de datos:', err.message);
    return;
  }
  console.log('Conectado a la base de datos SQLite');
});

// Insertar usuarios de autenticación
AUTH_USERS.forEach(user => {
  const tipoUsuario = user.role === 'ADMINISTRADOR' ? 'autoridad' : 'ciudadano';

  db.run(`
    INSERT OR REPLACE INTO Usuario (id_usuario, nombre, email, contrasena, tipo_usuario)
    VALUES (?, ?, ?, ?, ?)
  `, [user.id, user.nombre, `${user.username}@email.com`, user.password, tipoUsuario], function(err) {
    if (err) {
      console.error(`Error al insertar usuario ${user.username}:`, err.message);
    } else {
      console.log(`✓ Usuario ${user.username} insertado/actualizado`);
    }
  });
});

// Actualizar denuncias existentes para asignarlas a usuarios reales
db.run(`
  UPDATE Denuncia SET id_usuario = 2 WHERE id_usuario = 1;
`, [], function(err) {
  if (err) {
    console.error('Error al actualizar denuncias:', err.message);
  } else {
    console.log('✓ Denuncias actualizadas para usuarios reales');
  }
});

// Agregar más denuncias de prueba para diferentes usuarios
const denunciasExtra = [
  {
    usuario_id: 3,
    descripcion: 'Luz de calle rota en la plaza principal',
    latitud: -13.5160,
    longitud: -71.9770,
    tipo_incidencia: 'Iluminación Pública',
    estado: 'pendiente'
  },
  {
    usuario_id: 2,
    descripcion: 'Árbol caído bloqueando la acera',
    latitud: -13.5185,
    longitud: -71.9795,
    tipo_incidencia: 'Áreas Verdes',
    estado: 'en_proceso'
  }
];

denunciasExtra.forEach(denuncia => {
  db.run(`
    INSERT INTO Denuncia (id_usuario, descripcion, latitud, longitud, tipo_incidencia, estado)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    denuncia.usuario_id,
    denuncia.descripcion,
    denuncia.latitud,
    denuncia.longitud,
    denuncia.tipo_incidencia,
    denuncia.estado
  ], function(err) {
    if (err) {
      console.error('Error al insertar denuncia extra:', err.message);
    } else {
      console.log(`✓ Denuncia extra insertada (ID: ${this.lastID})`);
    }
  });
});

// Agregar seguimientos para las nuevas denuncias
setTimeout(() => {
  db.all('SELECT id_denuncia FROM Denuncia WHERE id_denuncia > 3', [], (err, rows) => {
    if (err) {
      console.error('Error al obtener denuncias nuevas:', err);
    } else {
      rows.forEach(denuncia => {
        db.run(`
          INSERT INTO Seguimiento (id_denuncia, id_autoridad, comentario)
          VALUES (?, 1, ?)
        `, [denuncia.id_denuncia, 'Denuncia registrada en el sistema.'], function(err) {
          if (err) {
            console.error('Error al agregar seguimiento:', err.message);
          } else {
            console.log(`✓ Seguimiento agregado para denuncia ${denuncia.id_denuncia}`);
          }
        });
      });
    }

    // Cerrar la base de datos después de 2 segundos
    setTimeout(() => {
      db.close((err) => {
        if (err) {
          console.error('Error al cerrar la base de datos:', err.message);
        } else {
          console.log('✓ Base de datos actualizada correctamente');
          console.log('✓ Usuarios del sistema de autenticación agregados');
          console.log('✓ Denuncias actualizadas para usuarios reales');
        }
      });
    }, 1000);
  });
}, 500);