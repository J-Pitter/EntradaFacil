// Middlewares de autenticación (401) y autorización por rol (403) - Tarea 4
const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'entradafacil_secreto_access_uniajc_2026';

// 1. Verificar que el usuario haya iniciado sesión con un Access Token válido
const verificarAutenticacion = (req, res, next) => {
  try {
    // Leemos el encabezado Authorization (formato esperado: "Bearer <token>")
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        ok: false,
        message: 'No autenticado: debes iniciar sesión y enviar un token de acceso',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verificamos el token únicamente con el secreto del ACCESS TOKEN
    const decoded = jwt.verify(token, ACCESS_SECRET);

    // Regla estricta: el refresh token NO puede usarse como sustituto del access token
    if (decoded.tipo !== 'access') {
      return res.status(401).json({
        ok: false,
        message: 'Token inválido: el refresh token solo puede usarse para renovar la sesión',
      });
    }

    // Guardamos los datos del usuario autenticado en req.usuario para los controladores
    req.usuario = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        ok: false,
        code: 'TOKEN_EXPIRED',
        message: 'Tu sesión (access token) ha expirado, por favor renuévala',
      });
    }

    return res.status(401).json({
      ok: false,
      message: 'Token de acceso inválido o corrupto',
    });
  }
};

// 2. Verificar que el rol del usuario autenticado tenga permiso para la operación
const autorizarRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    // Si por alguna razón no pasó primero por verificarAutenticacion -> 401
    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        message: 'No autenticado: debes iniciar sesión primero',
      });
    }

    // Si está autenticado pero su rol no está en la lista de permitidos -> 403 Forbidden
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        ok: false,
        message: `Acceso denegado (403): tu rol '${req.usuario.rol}' no tiene permisos para realizar esta acción. Se requiere: ${rolesPermitidos.join(' o ')}`,
      });
    }

    next();
  };
};

module.exports = {
  verificarAutenticacion,
  autorizarRoles,
};
