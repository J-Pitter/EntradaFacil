// Rutas de Tipos de Entrada (/api/tipos-entrada)
// Funcionalidad exclusiva de negocio del rol 'taquilla' (Crear, editar, eliminar).
// Los demás roles autenticados pueden consultarlos (GET).
const express = require('express');
const router = express.Router();
const tipoEntradaController = require('../controllers/tipoEntradaController');
const { verificarAutenticacion, autorizarRoles } = require('../middlewares/authMiddleware');

// Consulta permitida para cualquier usuario autenticado
router.get('/', verificarAutenticacion, tipoEntradaController.obtenerTiposEntrada);
router.get('/:id', verificarAutenticacion, tipoEntradaController.obtenerTipoEntradaPorId);

// Creación, actualización y eliminación exclusivas del rol 'taquilla' (403 para otros roles)
router.post('/', verificarAutenticacion, autorizarRoles('taquilla'), tipoEntradaController.crearTipoEntrada);
router.put('/:id', verificarAutenticacion, autorizarRoles('taquilla'), tipoEntradaController.actualizarTipoEntrada);
router.delete('/:id', verificarAutenticacion, autorizarRoles('taquilla'), tipoEntradaController.eliminarTipoEntrada);

module.exports = router;
