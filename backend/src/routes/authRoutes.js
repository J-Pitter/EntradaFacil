// Rutas de Autenticación (/api/auth)
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarAutenticacion } = require('../middlewares/authMiddleware');

// POST /api/auth/login -> Iniciar sesión y recibir accessToken + refreshToken
router.post('/login', authController.login);

// POST /api/auth/registro -> Autorregistro seguro (asigna rol no administrativo)
router.post('/registro', authController.registro);

// POST /api/auth/refresh -> Solicitar un nuevo accessToken usando el refreshToken
router.post('/refresh', authController.renovarToken);

// GET /api/auth/perfil -> Consultar los datos del usuario autenticado
router.get('/perfil', verificarAutenticacion, authController.obtenerPerfil);

module.exports = router;
