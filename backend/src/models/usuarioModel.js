// Modelo de Usuarios con soporte de Roles, Organizador asociado y ocultamiento estricto de password_hash
const pool = require('../config/db');

// 1. Obtener todos los usuarios (NUNCA devuelve password_hash)
const obtenerTodos = async () => {
  const query = `
    SELECT
      u.id,
      u.nombre,
      u.email,
      u.telefono,
      u.rol,
      u.fecha_registro,
      u.estado,
      o.id AS organizador_id
    FROM usuarios u
    LEFT JOIN organizadores o ON o.usuario_id = u.id
    ORDER BY u.id ASC;
  `;
  const resultado = await pool.query(query);
  return resultado.rows;
};

// 2. Obtener un solo usuario por su ID (NUNCA devuelve password_hash)
const obtenerPorId = async (id) => {
  const query = `
    SELECT
      u.id,
      u.nombre,
      u.email,
      u.telefono,
      u.rol,
      u.fecha_registro,
      u.estado,
      o.id AS organizador_id
    FROM usuarios u
    LEFT JOIN organizadores o ON o.usuario_id = u.id
    WHERE u.id = $1;
  `;
  const resultado = await pool.query(query, [id]);
  return resultado.rows[0];
};

// 3. Obtener usuario por email incluyendo password_hash (USO EXCLUSIVO INTERNO PARA LOGIN CON BCRYPT)
const obtenerPorEmailConHash = async (email) => {
  const query = `
    SELECT
      u.id,
      u.nombre,
      u.email,
      u.password_hash,
      u.telefono,
      u.rol,
      u.fecha_registro,
      u.estado,
      o.id AS organizador_id
    FROM usuarios u
    LEFT JOIN organizadores o ON o.usuario_id = u.id
    WHERE LOWER(u.email) = LOWER($1);
  `;
  const resultado = await pool.query(query, [email]);
  return resultado.rows[0];
};

// 4. Crear un nuevo usuario (NUNCA devuelve password_hash en el RETURNING)
const crear = async ({ nombre, email, password_hash, telefono, rol, estado }) => {
  const query = `
    INSERT INTO usuarios (nombre, email, password_hash, telefono, rol, estado)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, nombre, email, telefono, rol, fecha_registro, estado;
  `;
  const valores = [
    nombre,
    email,
    password_hash,
    telefono || null,
    rol || 'organizador',
    estado || 'activo',
  ];
  const resultado = await pool.query(query, valores);
  return resultado.rows[0];
};

// 5. Actualizar un usuario existente (Si password_hash viene null, conserva la contraseña actual)
const actualizar = async (id, { nombre, email, password_hash, telefono, rol, estado }) => {
  const query = `
    UPDATE usuarios
    SET nombre = $1,
        email = $2,
        password_hash = COALESCE($3, password_hash),
        telefono = $4,
        rol = $5,
        estado = $6
    WHERE id = $7
    RETURNING id, nombre, email, telefono, rol, fecha_registro, estado;
  `;
  const valores = [
    nombre,
    email,
    password_hash || null,
    telefono || null,
    rol || 'organizador',
    estado || 'activo',
    id,
  ];
  const resultado = await pool.query(query, valores);
  return resultado.rows[0];
};

// 6. Eliminar un usuario por su ID (NUNCA devuelve password_hash)
const eliminar = async (id) => {
  const query = `
    DELETE FROM usuarios
    WHERE id = $1
    RETURNING id, nombre, email, telefono, rol, fecha_registro, estado;
  `;
  const resultado = await pool.query(query, [id]);
  return resultado.rows[0];
};

// 7. Asegurar que un usuario con rol 'organizador' tenga su perfil en la tabla organizadores
const asegurarPerfilOrganizador = async (usuarioId, nombreEmpresa) => {
  const existente = await pool.query(
    'SELECT * FROM organizadores WHERE usuario_id = $1;',
    [usuarioId]
  );
  if (existente.rows[0]) {
    return existente.rows[0];
  }

  const creado = await pool.query(
    `
      INSERT INTO organizadores (usuario_id, nombre_empresa, descripcion, verificado)
      VALUES ($1, $2, $3, TRUE)
      RETURNING *;
    `,
    [usuarioId, nombreEmpresa || `Organizador #${usuarioId}`, 'Perfil de organizador de eventos']
  );
  return creado.rows[0];
};

module.exports = {
  obtenerTodos,
  obtenerPorId,
  obtenerPorEmailConHash,
  crear,
  actualizar,
  eliminar,
  asegurarPerfilOrganizador,
};
