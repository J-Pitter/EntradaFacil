// Rutas de Organizadores (/api/organizadores)
const express = require('express');
const router = express.Router();
const organizadorController = require('../controllers/organizadorController');
const { verificarAutenticacion, autorizarRoles } = require('../middlewares/authMiddleware');

router.get('/', verificarAutenticacion, organizadorController.obtenerOrganizadores);
router.get('/:id', verificarAutenticacion, organizadorController.obtenerOrganizadorPorId);
router.post('/', verificarAutenticacion, autorizarRoles('admin', 'organizador'), organizadorController.crearOrganizador);
router.put('/:id', verificarAutenticacion, autorizarRoles('admin', 'organizador'), organizadorController.actualizarOrganizador);
router.delete('/:id', verificarAutenticacion, autorizarRoles('admin'), organizadorController.eliminarOrganizador);

module.exports = router;
