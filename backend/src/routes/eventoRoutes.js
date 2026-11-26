// Rutas de Eventos (/api/eventos)
// Funcionalidad exclusiva del rol 'organizador' (con validación de propiedad del recurso en el controlador).
// Los demás roles autenticados pueden consultar los eventos (GET).
const express = require('express');
const router = express.Router();
const eventoController = require('../controllers/eventoController');
const { verificarAutenticacion, autorizarRoles } = require('../middlewares/authMiddleware');

// Consulta permitida para cualquier usuario autenticado
router.get('/', verificarAutenticacion, eventoController.obtenerEventos);
router.get('/:id', verificarAutenticacion, eventoController.obtenerEventoPorId);

// Creación, edición y eliminación exclusivas del rol 'organizador' (+ validación de propiedad del recurso)
router.post('/', verificarAutenticacion, autorizarRoles('organizador'), eventoController.crearEvento);
router.put('/:id', verificarAutenticacion, autorizarRoles('organizador'), eventoController.actualizarEvento);
router.delete('/:id', verificarAutenticacion, autorizarRoles('organizador'), eventoController.eliminarEvento);

module.exports = router;
