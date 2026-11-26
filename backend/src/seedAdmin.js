// Script de inicialización del primer usuario Administrador del sistema (Punto 3.2 - Tarea 4)
// Se ejecuta con: npm run seed:admin
require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('./config/db');

async function inicializarPrimerAdmin() {
  try {
    // Leemos los datos del primer administrador desde las variables de entorno (.env)
    const nombre = process.env.ADMIN_NOMBRE || 'Administrador Principal';
    const email = (process.env.ADMIN_EMAIL || 'admin@entradafacil.com').trim().toLowerCase();
    const passwordPlano = process.env.ADMIN_PASSWORD || 'admin123';
    const telefono = '3100000000';

    // Ciframos la contraseña usando bcrypt con 10 rondas de sal (prohibido guardar texto plano)
    const passwordHash = await bcrypt.hash(passwordPlano, 10);

    // Verificamos que la columna 'rol' exista en la tabla usuarios por si la BD tenía el esquema anterior
    await pool.query(`
      ALTER TABLE usuarios
      ADD COLUMN IF NOT EXISTS rol VARCHAR(30) NOT NULL DEFAULT 'organizador'
      CHECK (rol IN ('admin', 'organizador', 'taquilla'));
    `);

    // Insertamos o actualizamos el primer usuario con rol 'admin'
    const query = `
      INSERT INTO usuarios (nombre, email, password_hash, telefono, rol, estado)
      VALUES ($1, $2, $3, $4, 'admin', 'activo')
      ON CONFLICT (email)
      DO UPDATE SET
        nombre = EXCLUDED.nombre,
        password_hash = EXCLUDED.password_hash,
        rol = 'admin',
        estado = 'activo'
      RETURNING id, nombre, email, telefono, rol, fecha_registro, estado;
    `;

    const resultado = await pool.query(query, [nombre, email, passwordHash, telefono]);

    console.log('====================================================');
    console.log('Primer usuario Administrador inicializado con éxito:');
    console.log(resultado.rows[0]);
    console.log('====================================================');
  } catch (error) {
    console.error('Error al inicializar el primer usuario administrador:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

inicializarPrimerAdmin();
