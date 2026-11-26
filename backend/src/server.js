require('dotenv').config();

const bcrypt = require('bcrypt');
const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 4000;

// Sincroniza automáticamente la columna rol y las cuentas base con bcrypt al arrancar el servidor,
// para que a ningún integrante del grupo le falle si tenía la base de datos de la entrega anterior.
async function sincronizarEsquemaYCuentasBase() {
  await pool.query(`
    ALTER TABLE usuarios
    ADD COLUMN IF NOT EXISTS rol VARCHAR(30) NOT NULL DEFAULT 'organizador'
    CHECK (rol IN ('admin', 'organizador', 'taquilla'));
  `);

  const hashDemo = await bcrypt.hash('123456', 10);
  const hashAdmin = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);

  // Si habían usuarios viejos con contraseñas sin bcrypt (ej: 'hash_de_prueba_1'), los actualiza a bcrypt ('123456')
  await pool.query(
    `UPDATE usuarios SET password_hash = $1 WHERE password_hash NOT LIKE '$2%';`,
    [hashDemo]
  );

  // Asegura la cuenta inicial del Administrador
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@entradafacil.com').trim().toLowerCase();
  const adminNombre = process.env.ADMIN_NOMBRE || 'Administrador Principal';
  await pool.query(
    `
      INSERT INTO usuarios (nombre, email, password_hash, telefono, rol, estado)
      VALUES ($1, $2, $3, '3100000000', 'admin', 'activo')
      ON CONFLICT (email) DO UPDATE SET rol = 'admin', estado = 'activo';
    `,
    [adminNombre, adminEmail, hashAdmin]
  );

  // Asegura la cuenta de demostración para el rol 'taquilla'
  await pool.query(
    `
      INSERT INTO usuarios (nombre, email, password_hash, telefono, rol, estado)
      VALUES ('Valeria Torres', 'taquilla@example.com', $1, '3007778899', 'taquilla', 'activo')
      ON CONFLICT (email) DO UPDATE SET rol = 'taquilla', estado = 'activo';
    `,
    [hashDemo]
  );
}

app.listen(PORT, async () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
  try {
    await pool.query('SELECT NOW()');
    await sincronizarEsquemaYCuentasBase();
    console.log('Conexión a PostgreSQL exitosa y roles sincronizados');
  } catch (error) {
    console.error('Error al conectar con PostgreSQL:', error.message);
  }
});
