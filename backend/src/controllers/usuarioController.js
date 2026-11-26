// Controlador de Gestión de Usuarios (Exclusivo para el rol 'admin', usa bcrypt y nunca expone password_hash)
const bcrypt = require('bcrypt');
const usuarioModel = require('../models/usuarioModel');

const ROLES_VALIDOS = ['admin', 'organizador', 'taquilla'];

// 1. Obtener todos los usuarios (GET /api/usuarios)
const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await usuarioModel.obtenerTodos();

    return res.status(200).json({
      ok: true,
      data: usuarios,
      message: 'Usuarios obtenidos correctamente',
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al obtener los usuarios',
    });
  }
};

// 2. Obtener un usuario por su ID (GET /api/usuarios/:id)
const obtenerUsuarioPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id)) {
      return res.status(400).json({
        ok: false,
        message: 'El ID del usuario debe ser un número válido',
      });
    }

    const usuario = await usuarioModel.obtenerPorId(id);

    if (!usuario) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    return res.status(200).json({
      ok: true,
      data: usuario,
      message: 'Usuario encontrado correctamente',
    });
  } catch (error) {
    console.error('Error al obtener usuario por ID:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al buscar el usuario',
    });
  }
};

// 3. Crear un nuevo usuario (POST /api/usuarios) - Cifra contraseña con bcrypt y asigna rol
const crearUsuario = async (req, res) => {
  try {
    const { nombre, email, password, contrasena, password_hash, telefono, rol, estado } = req.body;
    const clavePlana = password || contrasena || password_hash;

    if (!nombre || !email || !clavePlana) {
      return res.status(400).json({
        ok: false,
        message: 'Los campos nombre, email y contraseña son obligatorios',
      });
    }

    if (String(clavePlana).length < 6) {
      return res.status(400).json({
        ok: false,
        message: 'La contraseña debe tener al menos 6 caracteres',
      });
    }

    const rolElegido = rol || 'organizador';
    if (!ROLES_VALIDOS.includes(rolElegido)) {
      return res.status(400).json({
        ok: false,
        message: "El rol debe ser 'admin', 'organizador' o 'taquilla'",
      });
    }

    if (estado && estado !== 'activo' && estado !== 'inactivo') {
      return res.status(400).json({
        ok: false,
        message: "El estado solo puede ser 'activo' o 'inactivo'",
      });
    }

    // Ciframos la contraseña con bcrypt (10 rondas de sal)
    const hashBcrypt = await bcrypt.hash(String(clavePlana), 10);

    const nuevoUsuario = await usuarioModel.crear({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password_hash: hashBcrypt,
      telefono: telefono ? telefono.trim() : null,
      rol: rolElegido,
      estado: estado || 'activo',
    });

    // Si el usuario creado tiene rol 'organizador', le aseguramos su perfil en la tabla organizadores
    if (rolElegido === 'organizador') {
      await usuarioModel.asegurarPerfilOrganizador(
        nuevoUsuario.id,
        `Producciones ${nuevoUsuario.nombre}`
      );
    }

    return res.status(201).json({
      ok: true,
      data: nuevoUsuario,
      message: 'Usuario creado exitosamente',
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);

    if (error.code === '23505') {
      return res.status(400).json({
        ok: false,
        message: 'Ya existe un usuario registrado con ese correo electrónico (email)',
      });
    }

    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al crear el usuario',
    });
  }
};

// 4. Actualizar datos o cambiar/promover rol de un usuario (PUT /api/usuarios/:id)
const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, contrasena, password_hash, telefono, rol, estado } = req.body;
    const clavePlana = password || contrasena || password_hash;

    if (isNaN(id)) {
      return res.status(400).json({
        ok: false,
        message: 'El ID del usuario debe ser un número válido',
      });
    }

    if (!nombre || !email) {
      return res.status(400).json({
        ok: false,
        message: 'Los campos nombre y email son obligatorios',
      });
    }

    const rolElegido = rol || 'organizador';
    if (!ROLES_VALIDOS.includes(rolElegido)) {
      return res.status(400).json({
        ok: false,
        message: "El rol debe ser 'admin', 'organizador' o 'taquilla'",
      });
    }

    if (estado && estado !== 'activo' && estado !== 'inactivo') {
      return res.status(400).json({
        ok: false,
        message: "El estado solo puede ser 'activo' o 'inactivo'",
      });
    }

    // Si el administrador envió una nueva contraseña, la ciframos con bcrypt; si la dejó vacía, conservamos la actual
    let nuevoHash = null;
    if (clavePlana && String(clavePlana).trim() !== '') {
      if (String(clavePlana).length < 6) {
        return res.status(400).json({
          ok: false,
          message: 'La nueva contraseña debe tener al menos 6 caracteres',
        });
      }
      nuevoHash = await bcrypt.hash(String(clavePlana), 10);
    }

    const usuarioActualizado = await usuarioModel.actualizar(id, {
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password_hash: nuevoHash,
      telefono: telefono ? telefono.trim() : null,
      rol: rolElegido,
      estado: estado || 'activo',
    });

    if (!usuarioActualizado) {
      return res.status(404).json({
        ok: false,
        message: 'No se encontró el usuario que intentas actualizar',
      });
    }

    // Si fue promovido/cambiado a 'organizador', aseguramos su registro en la tabla organizadores
    if (rolElegido === 'organizador') {
      await usuarioModel.asegurarPerfilOrganizador(
        usuarioActualizado.id,
        `Producciones ${usuarioActualizado.nombre}`
      );
    }

    return res.status(200).json({
      ok: true,
      data: usuarioActualizado,
      message: 'Usuario actualizado correctamente',
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);

    if (error.code === '23505') {
      return res.status(400).json({
        ok: false,
        message: 'Ese correo electrónico (email) ya pertenece a otro usuario',
      });
    }

    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al actualizar el usuario',
    });
  }
};

// 5. Eliminar un usuario por su ID (DELETE /api/usuarios/:id)
const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id)) {
      return res.status(400).json({
        ok: false,
        message: 'El ID del usuario debe ser un número válido',
      });
    }

    // Evitamos que el administrador autenticado elimine su propia cuenta accidentalmente
    if (req.usuario && Number(id) === Number(req.usuario.id)) {
      return res.status(400).json({
        ok: false,
        message: 'No puedes eliminar tu propia cuenta de administrador mientras estás en sesión',
      });
    }

    const usuarioEliminado = await usuarioModel.eliminar(id);

    if (!usuarioEliminado) {
      return res.status(404).json({
        ok: false,
        message: 'No se encontró el usuario que intentas eliminar',
      });
    }

    return res.status(200).json({
      ok: true,
      data: usuarioEliminado,
      message: 'Usuario eliminado correctamente',
    });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);

    if (error.code === '23503') {
      return res.status(400).json({
        ok: false,
        message: 'No se puede eliminar el usuario porque tiene eventos o registros asociados',
      });
    }

    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al eliminar el usuario',
    });
  }
};

module.exports = {
  obtenerUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
};
