// Controlador de Eventos (Funcionalidad exclusiva del rol 'organizador' con validación de propiedad del recurso)
const eventoModel = require('../models/eventoModel');
const usuarioModel = require('../models/usuarioModel');

const ESTADOS_VALIDOS = ['borrador', 'publicado', 'finalizado', 'cancelado'];

// 1. Obtener todos los eventos (GET /api/eventos) - Accesible para cualquier rol autenticado
const obtenerEventos = async (req, res) => {
  try {
    const eventos = await eventoModel.obtenerTodos();

    return res.status(200).json({
      ok: true,
      data: eventos,
      message: 'Eventos obtenidos correctamente',
    });
  } catch (error) {
    console.error('Error al obtener eventos:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al obtener los eventos',
    });
  }
};

// 2. Obtener un evento por su ID (GET /api/eventos/:id)
const obtenerEventoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id)) {
      return res.status(400).json({
        ok: false,
        message: 'El ID del evento debe ser un número válido',
      });
    }

    const evento = await eventoModel.obtenerPorId(id);

    if (!evento) {
      return res.status(404).json({
        ok: false,
        message: 'Evento no encontrado',
      });
    }

    return res.status(200).json({
      ok: true,
      data: evento,
      message: 'Evento encontrado correctamente',
    });
  } catch (error) {
    console.error('Error al obtener evento por ID:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al buscar el evento',
    });
  }
};

// 3. Crear un nuevo evento (POST /api/eventos) - Exclusivo del rol 'organizador'
const crearEvento = async (req, res) => {
  try {
    const {
      organizador_id,
      categoria_id,
      sede_id,
      titulo,
      descripcion,
      fecha_inicio,
      fecha_fin,
      estado,
    } = req.body || {};

    // Obtenemos o creamos el perfil de organizador perteneciente al usuario autenticado
    const perfilOrg = await usuarioModel.asegurarPerfilOrganizador(
      req.usuario.id,
      `Producciones ${req.usuario.nombre}`
    );

    // Validación de propiedad del recurso: un organizador NO puede crear eventos a nombre de otro organizador
    if (
      organizador_id !== undefined &&
      organizador_id !== '' &&
      Number(organizador_id) !== Number(perfilOrg.id)
    ) {
      return res.status(403).json({
        ok: false,
        message: 'Acceso denegado (403): solo puedes registrar eventos a nombre de tu propio perfil de organizador',
      });
    }

    if (categoria_id === undefined || sede_id === undefined || !titulo || !fecha_inicio) {
      return res.status(400).json({
        ok: false,
        message: 'Los campos categoria_id, sede_id, titulo y fecha_inicio son obligatorios',
      });
    }

    if (estado && !ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({
        ok: false,
        message: "El estado debe ser 'borrador', 'publicado', 'finalizado' o 'cancelado'",
      });
    }

    if (fecha_fin && new Date(fecha_fin) < new Date(fecha_inicio)) {
      return res.status(400).json({
        ok: false,
        message: 'La fecha_fin no puede ser anterior a la fecha_inicio',
      });
    }

    const nuevoEvento = await eventoModel.crear({
      organizador_id: perfilOrg.id,
      categoria_id: Number(categoria_id),
      sede_id: Number(sede_id),
      titulo: titulo.trim(),
      descripcion: descripcion ? descripcion.trim() : null,
      fecha_inicio,
      fecha_fin: fecha_fin || null,
      estado: estado || 'borrador',
    });

    return res.status(201).json({
      ok: true,
      data: nuevoEvento,
      message: 'Evento creado exitosamente',
    });
  } catch (error) {
    console.error('Error al crear evento:', error);

    if (error.code === '23503') {
      return res.status(400).json({
        ok: false,
        message: 'La categoría o la sede especificada no existe',
      });
    }

    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al crear el evento',
    });
  }
};

// 4. Actualizar un evento existente (PUT /api/eventos/:id) - Valida propiedad del recurso (403 si es de otro organizador)
const actualizarEvento = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      categoria_id,
      sede_id,
      titulo,
      descripcion,
      fecha_inicio,
      fecha_fin,
      estado,
    } = req.body || {};

    if (isNaN(id)) {
      return res.status(400).json({
        ok: false,
        message: 'El ID del evento debe ser un número válido',
      });
    }

    // Buscamos primero el evento para verificar que exista y quién es su propietario
    const eventoExistente = await eventoModel.obtenerPorId(id);
    if (!eventoExistente) {
      return res.status(404).json({
        ok: false,
        message: 'No se encontró el evento que intentas actualizar',
      });
    }

    // Validación de propiedad del recurso (Punto 3.1 y 3.3):
    // El organizador autenticado solo puede editar los eventos donde él sea el propietario
    if (Number(eventoExistente.organizador_usuario_id) !== Number(req.usuario.id)) {
      return res.status(403).json({
        ok: false,
        message: 'Acceso denegado (403): no puedes editar este evento porque pertenece a otro organizador',
      });
    }

    if (categoria_id === undefined || sede_id === undefined || !titulo || !fecha_inicio) {
      return res.status(400).json({
        ok: false,
        message: 'Los campos categoria_id, sede_id, titulo y fecha_inicio son obligatorios',
      });
    }

    if (estado && !ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({
        ok: false,
        message: "El estado debe ser 'borrador', 'publicado', 'finalizado' o 'cancelado'",
      });
    }

    if (fecha_fin && new Date(fecha_fin) < new Date(fecha_inicio)) {
      return res.status(400).json({
        ok: false,
        message: 'La fecha_fin no puede ser anterior a la fecha_inicio',
      });
    }

    const eventoActualizado = await eventoModel.actualizar(id, {
      organizador_id: eventoExistente.organizador_id,
      categoria_id: Number(categoria_id),
      sede_id: Number(sede_id),
      titulo: titulo.trim(),
      descripcion: descripcion ? descripcion.trim() : null,
      fecha_inicio,
      fecha_fin: fecha_fin || null,
      estado: estado || 'borrador',
    });

    return res.status(200).json({
      ok: true,
      data: eventoActualizado,
      message: 'Evento actualizado correctamente',
    });
  } catch (error) {
    console.error('Error al actualizar evento:', error);

    if (error.code === '23503') {
      return res.status(400).json({
        ok: false,
        message: 'La categoría o la sede especificada no existe',
      });
    }

    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al actualizar el evento',
    });
  }
};

// 5. Eliminar un evento por su ID (DELETE /api/eventos/:id) - Valida propiedad del recurso (403 si es de otro organizador)
const eliminarEvento = async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id)) {
      return res.status(400).json({
        ok: false,
        message: 'El ID del evento debe ser un número válido',
      });
    }

    const eventoExistente = await eventoModel.obtenerPorId(id);
    if (!eventoExistente) {
      return res.status(404).json({
        ok: false,
        message: 'No se encontró el evento que intentas eliminar',
      });
    }

    // Validación de propiedad del recurso: no puede eliminar eventos de otros organizadores
    if (Number(eventoExistente.organizador_usuario_id) !== Number(req.usuario.id)) {
      return res.status(403).json({
        ok: false,
        message: 'Acceso denegado (403): no puedes eliminar este evento porque pertenece a otro organizador',
      });
    }

    const eventoEliminado = await eventoModel.eliminar(id);

    return res.status(200).json({
      ok: true,
      data: eventoEliminado,
      message: 'Evento eliminado correctamente',
    });
  } catch (error) {
    console.error('Error al eliminar evento:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor al eliminar el evento',
    });
  }
};

module.exports = {
  obtenerEventos,
  obtenerEventoPorId,
  crearEvento,
  actualizarEvento,
  eliminarEvento,
};
