// Controlador de Autenticación: Login, Autorregistro seguro, Refresh Token y Perfil
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuarioModel = require('../models/usuarioModel');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'entradafacil_secreto_access_uniajc_2026';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'entradafacil_secreto_refresh_uniajc_2026';

// Función auxiliar para firmar el Access Token (vigencia corta, ej: 15m)
const generarAccessToken = (usuario) => {
  return jwt.sign(
    {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      organizador_id: usuario.organizador_id || null,
      tipo: 'access',
    },
    ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
};

// Función auxiliar para firmar el Refresh Token (vigencia larga, ej: 7d)
const generarRefreshToken = (usuario) => {
  return jwt.sign(
    {
      id: usuario.id,
      tipo: 'refresh',
    },
    REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

// 1. Iniciar sesión (POST /api/auth/login)
const login = async (req, res) => {
  try {
    const { email, password, contrasena, password_hash } = req.body;
    const clavePlana = password || contrasena || password_hash;

    if (!email || !clavePlana) {
      return res.status(400).json({
        ok: false,
        message: 'Debes ingresar tu correo electrónico y tu contraseña',
      });
    }

    // Buscamos al usuario por correo (incluyendo password_hash solo para compararlo con bcrypt)
    const usuarioDB = await usuarioModel.obtenerPorEmailConHash(email.trim().toLowerCase());

    if (!usuarioDB) {
      return res.status(401).json({
        ok: false,
        message: 'Credenciales incorrectas: correo o contraseña inválidos',
      });
    }

    if (usuarioDB.estado !== 'activo') {
      return res.status(403).json({
        ok: false,
        message: 'Tu cuenta se encuentra inactiva. Contacta al administrador',
      });
    }

    // Comparamos la contraseña ingresada con el hash bcrypt almacenado en PostgreSQL
    const coincide = await bcrypt.compare(String(clavePlana), usuarioDB.password_hash);
    if (!coincide) {
      return res.status(401).json({
        ok: false,
        message: 'Credenciales incorrectas: correo o contraseña inválidos',
      });
    }

    // Si es organizador, nos aseguramos de que tenga su perfil en la tabla organizadores
    let organizadorId = usuarioDB.organizador_id;
    if (usuarioDB.rol === 'organizador' && !organizadorId) {
      const org = await usuarioModel.asegurarPerfilOrganizador(usuarioDB.id, usuarioDB.nombre);
      organizadorId = org.id;
    }

    // Construimos el objeto de usuario NUNCA incluyendo password_hash
    const usuarioLimpio = {
      id: usuarioDB.id,
      nombre: usuarioDB.nombre,
      email: usuarioDB.email,
      telefono: usuarioDB.telefono,
      rol: usuarioDB.rol,
      estado: usuarioDB.estado,
      fecha_registro: usuarioDB.fecha_registro,
      organizador_id: organizadorId || null,
    };

    const accessToken = generarAccessToken(usuarioLimpio);
    const refreshToken = generarRefreshToken(usuarioLimpio);

    return res.status(200).json({
      ok: true,
      data: {
        accessToken,
        refreshToken,
        usuario: usuarioLimpio,
      },
      message: 'Inicio de sesión exitoso',
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al iniciar sesión',
    });
  }
};

// 2. Autorregistro de usuarios (POST /api/auth/registro)
// Controla de forma segura el rol para evitar que un usuario se otorgue permisos de admin
const registro = async (req, res) => {
  try {
    const { nombre, email, password, contrasena, telefono, rol, nombre_empresa } = req.body;
    const clavePlana = password || contrasena;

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

    // Seguridad: en el autorregistro está PROHIBIDO asignarse el rol 'admin'
    if (rol === 'admin') {
      return res.status(403).json({
        ok: false,
        message: 'No tienes autorización para registrarte con permisos administrativos',
      });
    }

    // Solo permitimos roles operativos ('organizador' por defecto o 'taquilla')
    const rolSeguro = rol === 'taquilla' ? 'taquilla' : 'organizador';

    // Ciframos la contraseña con bcrypt antes de guardarla en la base de datos
    const passwordHash = await bcrypt.hash(String(clavePlana), 10);

    const nuevoUsuario = await usuarioModel.crear({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password_hash: passwordHash,
      telefono: telefono ? telefono.trim() : null,
      rol: rolSeguro,
      estado: 'activo',
    });

    // Si se registró como organizador, creamos automáticamente su perfil en la tabla organizadores
    let organizadorId = null;
    if (rolSeguro === 'organizador') {
      const org = await usuarioModel.asegurarPerfilOrganizador(
        nuevoUsuario.id,
        nombre_empresa ? nombre_empresa.trim() : `Producciones ${nuevoUsuario.nombre}`
      );
      organizadorId = org.id;
    }

    const usuarioRespuesta = {
      ...nuevoUsuario,
      organizador_id: organizadorId,
    };

    const accessToken = generarAccessToken(usuarioRespuesta);
    const refreshToken = generarRefreshToken(usuarioRespuesta);

    return res.status(201).json({
      ok: true,
      data: {
        accessToken,
        refreshToken,
        usuario: usuarioRespuesta,
      },
      message: 'Cuenta registrada exitosamente',
    });
  } catch (error) {
    console.error('Error en autorregistro:', error);

    if (error.code === '23505') {
      return res.status(400).json({
        ok: false,
        message: 'Ya existe una cuenta registrada con ese correo electrónico',
      });
    }

    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al registrar la cuenta',
    });
  }
};

// 3. Renovar el Access Token usando el Refresh Token (POST /api/auth/refresh)
const renovarToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        ok: false,
        message: 'No se proporcionó el refresh token para renovar la sesión',
      });
    }

    // Verificamos exclusivamente con el secreto del REFRESH TOKEN
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

    if (decoded.tipo !== 'refresh') {
      return res.status(401).json({
        ok: false,
        message: 'El token enviado no es un refresh token válido',
      });
    }

    // Consultamos al usuario en la BD para verificar que siga existiendo y esté activo
    const usuarioActual = await usuarioModel.obtenerPorId(decoded.id);

    if (!usuarioActual || usuarioActual.estado !== 'activo') {
      return res.status(401).json({
        ok: false,
        message: 'El usuario ya no existe o su cuenta fue desactivada',
      });
    }

    const nuevoAccessToken = generarAccessToken(usuarioActual);

    return res.status(200).json({
      ok: true,
      data: {
        accessToken: nuevoAccessToken,
        usuario: usuarioActual,
      },
      message: 'Access token renovado exitosamente',
    });
  } catch (error) {
    return res.status(401).json({
      ok: false,
      message: 'Refresh token inválido o expirado. Debes iniciar sesión nuevamente',
    });
  }
};

// 4. Obtener el perfil del usuario autenticado actualmente (GET /api/auth/perfil)
const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await usuarioModel.obtenerPorId(req.usuario.id);

    if (!usuario) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    return res.status(200).json({
      ok: true,
      data: usuario,
      message: 'Perfil obtenido correctamente',
    });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al obtener el perfil',
    });
  }
};

module.exports = {
  login,
  registro,
  renovarToken,
  obtenerPerfil,
};
