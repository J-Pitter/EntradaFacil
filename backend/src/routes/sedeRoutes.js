// Rutas de Sedes (/api/sedes)
// Funcionalidad exclusiva de negocio del rol 'admin' (Crear, editar, eliminar).
// Los demás roles autenticados pueden consultarlas (GET).
const express = require('express');
const router = express.Router();
const sedeController = require('../controllers/sedeController');
const { verificarAutenticacion, autorizarRoles } = require('../middlewares/authMiddleware');

// Consulta permitida para cualquier usuario autenticado
router.get('/', verificarAutenticacion, sedeController.obtenerSedes);
router.get('/:id', verificarAutenticacion, sedeController.obtenerSedePorId);

// Creación, actualización y eliminación exclusivas del rol 'admin' (403 para otros roles)
router.post('/', verificarAutenticacion, autorizarRoles('admin'), sedeController.crearSede);
router.put('/:id', verificarAutenticacion, autorizarRoles('admin'), sedeController.actualizarSede);
router.delete('/:id', verificarAutenticacion, autorizarRoles('admin'), sedeController.eliminarSede);

module.exports = router;
