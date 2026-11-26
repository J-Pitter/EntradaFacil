'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/ui/PageHeader';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import DataTable from '@/components/ui/DataTable';
import ConfirmModal from '@/components/ui/ConfirmModal';
import Badge from '@/components/ui/Badge';

export default function EventosPage() {
  const { usuario } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [aEliminar, setAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const esOrganizador = usuario?.rol === 'organizador';
  const esPropietario = (evento) =>
    esOrganizador && Number(evento.organizador_usuario_id) === Number(usuario?.id);

  useEffect(() => {
    async function cargar() {
      try {
        const respuesta = await api.listar('eventos');
        setEventos(respuesta.data);
      } catch (e) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  const columnas = [
    { clave: 'id', titulo: 'ID' },
    { clave: 'titulo', titulo: 'Título' },
    {
      clave: 'organizador_nombre',
      titulo: 'Organizador (Propietario)',
      render: (f) => (
        <div className="flex flex-wrap items-center gap-2">
          <span>{f.organizador_nombre || `Org #${f.organizador_id}`}</span>
          {esPropietario(f) && <Badge tipo="activo">Propio</Badge>}
        </div>
      ),
    },
    { clave: 'categoria_nombre', titulo: 'Categoría' },
    { clave: 'sede_nombre', titulo: 'Sede' },
    {
      clave: 'fecha_inicio',
      titulo: 'Inicio',
      render: (f) => new Date(f.fecha_inicio).toLocaleDateString('es-CO'),
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (f) => (
        <Badge tipo={f.estado === 'publicado' ? 'activo' : 'inactivo'}>{f.estado}</Badge>
      ),
    },
  ];

  async function confirmarEliminar() {
    setEliminando(true);
    setError('');
    setExito('');
    try {
      await api.eliminar('eventos', aEliminar.id);
      setEventos((prev) => prev.filter((ev) => ev.id !== aEliminar.id));
      setExito(`Evento "${aEliminar.titulo}" eliminado correctamente`);
    } catch (e) {
      setError(e.message);
    } finally {
      setEliminando(false);
      setAEliminar(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <PageHeader
        titulo="Eventos"
        descripcion={
          esOrganizador
            ? 'Funcionalidad exclusiva del rol Organizador: crea eventos y edita o elimina únicamente los que te pertenecen.'
            : 'Modo de solo consulta: únicamente el rol Organizador puede registrar y administrar sus eventos.'
        }
      />

      {esOrganizador && (
        <Link
          href="/eventos/nuevo"
          className="mb-4 inline-block rounded-[10px] bg-[#7138e8] px-4 py-2 text-sm font-medium text-white"
        >
          + Nuevo evento
        </Link>
      )}

      {error && <Alert tipo="error">{error}</Alert>}
      {exito && <Alert tipo="exito">{exito}</Alert>}

      {cargando ? (
        <Spinner />
      ) : eventos.length === 0 ? (
        <EmptyState mensaje="Aún no hay eventos registrados" />
      ) : (
        <DataTable
          columnas={columnas}
          filas={eventos}
          basePath="/eventos"
          onEliminar={setAEliminar}
          puedeEditar={(fila) => esPropietario(fila)}
          puedeEliminar={(fila) => esPropietario(fila)}
        />
      )}

      <ConfirmModal
        abierto={aEliminar !== null}
        mensaje={`Se eliminará el evento "${aEliminar?.titulo}". Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onCancelar={() => setAEliminar(null)}
        onConfirmar={confirmarEliminar}
      />
    </div>
  );
}
