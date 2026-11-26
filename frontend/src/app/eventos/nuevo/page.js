'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import PageHeader from '@/components/ui/PageHeader';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';

const ESTADOS = ['borrador', 'publicado', 'finalizado', 'cancelado'];

export default function NuevoEventoPage() {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [sedeId, setSedeId] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [estado, setEstado] = useState('publicado');

  const [categorias, setCategorias] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  useEffect(() => {
    async function cargarOpciones() {
      try {
        const [respCat, respSedes] = await Promise.all([
          api.listar('categorias'),
          api.listar('sedes'),
        ]);
        setCategorias(respCat.data);
        setSedes(respSedes.data);
      } catch (e) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    }
    cargarOpciones();
  }, []);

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
      await api.crear('eventos', {
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || null,
        categoria_id: Number(categoriaId),
        sede_id: Number(sedeId),
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin || null,
        estado,
      });
      setExito(`Evento "${titulo.trim()}" registrado exitosamente bajo tu perfil de organizador`);
      setTitulo('');
      setDescripcion('');
      setCategoriaId('');
      setSedeId('');
      setFechaInicio('');
      setFechaFin('');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <PageHeader titulo="Nuevo evento" />

      {error && <Alert tipo="error">{error}</Alert>}
      {exito && <Alert tipo="exito">{exito}</Alert>}
      {cargando && <Spinner />}

      {!cargando && (
        <form onSubmit={manejarEnvio} className="mt-4 space-y-4">
          <FormField
            etiqueta="Título del evento"
            valor={titulo}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />

          <FormField
            etiqueta="Descripción"
            valor={descripcion}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />

          <div>
            <label htmlFor="categoria" className="mb-1 block text-sm font-medium text-[#241a36]">
              Categoría
            </label>
            <select
              id="categoria"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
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
          />

          <FormField
            etiqueta="Fecha y hora de fin (opcional)"
            tipo="datetime-local"
            type="datetime-local"
            valor={fechaFin}
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
          />

          <div>
            <label htmlFor="estado" className="mb-1 block text-sm font-medium text-[#241a36]">
              Estado
            </label>
            <select
              id="estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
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
            <Button type="submit" disabled={enviando}>
              {enviando ? 'Guardando...' : 'Guardar'}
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
