// Rutas de Categorías de Evento (/api/categorias)
// Funcionalidad exclusiva de negocio del rol 'admin' (Crear, editar, eliminar).
// Los demás roles autenticados pueden consultarlas (GET).
const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoriaController');
const { verificarAutenticacion, autorizarRoles } = require('../middlewares/authMiddleware');

// Consulta permitida para cualquier usuario autenticado (admin, organizador, taquilla)
router.get('/', verificarAutenticacion, categoriaController.obtenerCategorias);
router.get('/:id', verificarAutenticacion, categoriaController.obtenerCategoriaPorId);

// Creación, actualización y eliminación exclusivas del rol 'admin' (403 para otros roles)
router.post('/', verificarAutenticacion, autorizarRoles('admin'), categoriaController.crearCategoria);
router.put('/:id', verificarAutenticacion, autorizarRoles('admin'), categoriaController.actualizarCategoria);
router.delete('/:id', verificarAutenticacion, autorizarRoles('admin'), categoriaController.eliminarCategoria);

module.exports = router;
