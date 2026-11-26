// Rutas de Gestión de Usuarios (/api/usuarios) - Módulo transversal exclusivo del rol 'admin'
const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { verificarAutenticacion, autorizarRoles } = require('../middlewares/authMiddleware');

// Todas las rutas de usuarios requieren estar autenticado (401) y tener rol 'admin' (403)
router.use(verificarAutenticacion, autorizarRoles('admin'));

// GET /api/usuarios -> Listar todos los usuarios
router.get('/', usuarioController.obtenerUsuarios);

// GET /api/usuarios/:id -> Obtener un usuario por ID
router.get('/:id', usuarioController.obtenerUsuarioPorId);

// POST /api/usuarios -> Crear un nuevo usuario
router.post('/', usuarioController.crearUsuario);

// PUT /api/usuarios/:id -> Actualizar datos o cambiar/promover rol de un usuario
router.put('/:id', usuarioController.actualizarUsuario);

// DELETE /api/usuarios/:id -> Eliminar un usuario por ID
router.delete('/:id', usuarioController.eliminarUsuario);

module.exports = router;
