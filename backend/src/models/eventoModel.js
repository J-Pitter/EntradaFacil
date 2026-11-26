// Modelo de Eventos con información del organizador propietario (usuario_id) para validar propiedad del recurso
const pool = require('../config/db');

// 1. Obtener todos los eventos incluyendo datos de su organizador, categoría y sede
const obtenerTodos = async () => {
  const query = `
    SELECT
      e.*,
      o.nombre_empresa AS organizador_nombre,
      o.usuario_id AS organizador_usuario_id,
      c.nombre AS categoria_nombre,
      s.nombre AS sede_nombre
    FROM eventos e
    LEFT JOIN organizadores o ON o.id = e.organizador_id
    LEFT JOIN categorias_evento c ON c.id = e.categoria_id
    LEFT JOIN sedes s ON s.id = e.sede_id
    ORDER BY e.id ASC;
  `;
  const resultado = await pool.query(query);
  return resultado.rows;
};

// 2. Obtener un evento por su ID incluyendo el usuario_id del organizador propietario
const obtenerPorId = async (id) => {
  const query = `
    SELECT
      e.*,
      o.nombre_empresa AS organizador_nombre,
      o.usuario_id AS organizador_usuario_id,
      c.nombre AS categoria_nombre,
      s.nombre AS sede_nombre
    FROM eventos e
    LEFT JOIN organizadores o ON o.id = e.organizador_id
    LEFT JOIN categorias_evento c ON c.id = e.categoria_id
    LEFT JOIN sedes s ON s.id = e.sede_id
    WHERE e.id = $1;
  `;
  const resultado = await pool.query(query, [id]);
  return resultado.rows[0];
};

// 3. Crear un nuevo evento
const crear = async ({
  organizador_id,
  categoria_id,
  sede_id,
  titulo,
  descripcion,
  fecha_inicio,
  fecha_fin,
  estado,
}) => {
  const query = `
    INSERT INTO eventos (
      organizador_id,
      categoria_id,
      sede_id,
      titulo,
      descripcion,
      fecha_inicio,
      fecha_fin,
      estado
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *;
  `;
  const valores = [
    organizador_id,
    categoria_id,
    sede_id,
    titulo,
    descripcion || null,
    fecha_inicio,
    fecha_fin || null,
    estado || 'borrador',
  ];
  const resultado = await pool.query(query, valores);
  return resultado.rows[0];
};

// 4. Actualizar un evento existente por su ID
const actualizar = async (
  id,
  {
    organizador_id,
    categoria_id,
    sede_id,
    titulo,
    descripcion,
    fecha_inicio,
    fecha_fin,
    estado,
  }
) => {
  const query = `
    UPDATE eventos
    SET organizador_id = $1,
        categoria_id = $2,
        sede_id = $3,
        titulo = $4,
        descripcion = $5,
        fecha_inicio = $6,
        fecha_fin = $7,
        estado = $8
    WHERE id = $9
    RETURNING *;
  `;
  const valores = [
    organizador_id,
    categoria_id,
    sede_id,
    titulo,
    descripcion || null,
    fecha_inicio,
    fecha_fin || null,
    estado || 'borrador',
    id,
  ];
  const resultado = await pool.query(query, valores);
  return resultado.rows[0];
};

// 5. Eliminar un evento por su ID
const eliminar = async (id) => {
  const query = 'DELETE FROM eventos WHERE id = $1 RETURNING *;';
  const resultado = await pool.query(query, [id]);
  return resultado.rows[0];
};

module.exports = {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
};
