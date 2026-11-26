'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/ui/PageHeader';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';

const ESTADOS = ['borrador', 'publicado', 'finalizado', 'cancelado'];

function formatearParaInputFecha(valor) {
  if (!valor) return '';
  const d = new Date(valor);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditarEventoPage() {
  const { id } = useParams();
  const { usuario } = useAuth();

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [sedeId, setSedeId] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [estado, setEstado] = useState('borrador');
  const [propietarioUsuarioId, setPropietarioUsuarioId] = useState(null);

  const [categorias, setCategorias] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [cargado, setCargado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        const [respEvento, respCat, respSedes] = await Promise.all([
          api.obtener('eventos', id),
          api.listar('categorias'),
          api.listar('sedes'),
        ]);
        const ev = respEvento.data;
        setTitulo(ev.titulo);
        setDescripcion(ev.descripcion || '');
        setCategoriaId(String(ev.categoria_id));
        setSedeId(String(ev.sede_id));
        setFechaInicio(formatearParaInputFecha(ev.fecha_inicio));
        setFechaFin(formatearParaInputFecha(ev.fecha_fin));
        setEstado(ev.estado);
        setPropietarioUsuarioId(ev.organizador_usuario_id);
        setCategorias(respCat.data);
        setSedes(respSedes.data);
        setCargado(true);
      } catch (e) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [id]);

  const noEsPropietario =
    cargado &&
    propietarioUsuarioId !== null &&
    Number(propietarioUsuarioId) !== Number(usuario?.id);

  async function manejarEnvio(e) {
    e.preventDefault();
    setError('');
    setExito('');

    if (!titulo.trim() || !categoriaId || !sedeId || !fechaInicio) {
      setError('Título, categoría, sede y fecha de inicio son obligatorios');
      return;
    }

    setEnviando(true);
    try {
      await api.actualizar('eventos', id, {
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || null,
        categoria_id: Number(categoriaId),
        sede_id: Number(sedeId),
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin || null,
        estado,
      });
      setExito('Evento actualizado correctamente');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <PageHeader titulo="Editar evento" />

      {error && <Alert tipo="error">{error}</Alert>}
      {exito && <Alert tipo="exito">{exito}</Alert>}
      {cargando && <Spinner />}

      {noEsPropietario && (
        <div className="mt-4">
          <Alert tipo="error" titulo="No eres el propietario de este evento (403)">
            Este evento pertenece a otro organizador. Solo puedes editar los eventos creados bajo tu propio perfil.
          </Alert>
        </div>
      )}

      {cargado && (
        <form onSubmit={manejarEnvio} className="mt-4 space-y-4">
          <FormField
            etiqueta="Título del evento"
            valor={titulo}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            disabled={noEsPropietario}
          />

          <FormField
            etiqueta="Descripción"
            valor={descripcion}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            disabled={noEsPropietario}
          />

          <div>
            <label htmlFor="categoria" className="mb-1 block text-sm font-medium text-[#241a36]">
              Categoría
            </label>
            <select
              id="categoria"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              disabled={noEsPropietario}
              className="w-full rounded-[10px] border border-[#e9e4f0] bg-white px-3 py-3 text-[#241a36]"
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sede" className="mb-1 block text-sm font-medium text-[#241a36]">
              Sede
            </label>
            <select
              id="sede"
              value={sedeId}
              onChange={(e) => setSedeId(e.target.value)}
              disabled={noEsPropietario}
              className="w-full rounded-[10px] border border-[#e9e4f0] bg-white px-3 py-3 text-[#241a36]"
            >
              <option value="">Selecciona una sede</option>
              {sedes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre} ({s.ciudad})
                </option>
              ))}
            </select>
          </div>

          <FormField
            etiqueta="Fecha y hora de inicio"
            tipo="datetime-local"
            type="datetime-local"
            valor={fechaInicio}
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            disabled={noEsPropietario}
          />

          <FormField
            etiqueta="Fecha y hora de fin (opcional)"
            tipo="datetime-local"
            type="datetime-local"
            valor={fechaFin}
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            disabled={noEsPropietario}
          />

          <div>
            <label htmlFor="estado" className="mb-1 block text-sm font-medium text-[#241a36]">
              Estado
            </label>
            <select
              id="estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              disabled={noEsPropietario}
              className="w-full rounded-[10px] border border-[#e9e4f0] bg-white px-3 py-3 text-[#241a36]"
            >
              {ESTADOS.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={enviando || noEsPropietario}>
              {enviando ? 'Guardando...' : 'Guardar cambios'}
            </Button>
            <Link href="/eventos" className="px-4 py-2 text-sm font-medium text-[#776d86]">
              Volver a la lista
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
