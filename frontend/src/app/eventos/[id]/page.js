'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PageHeader from '@/components/ui/PageHeader';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';

export default function DetalleEventoPage() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const [evento, setEvento] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        const respuesta = await api.obtener('eventos', id);
        setEvento(respuesta.data);
      } catch (e) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [id]);

  const esPropietario =
    usuario?.rol === 'organizador' &&
    evento &&
    Number(evento.organizador_usuario_id) === Number(usuario?.id);

  const filas = evento
    ? [
        { etiqueta: 'ID', valor: evento.id },
        { etiqueta: 'Título', valor: evento.titulo },
        { etiqueta: 'Descripción', valor: evento.descripcion || 'Sin descripción' },
        {
          etiqueta: 'Organizador Propietario',
          valor: `${evento.organizador_nombre || `Organizador #${evento.organizador_id}`} ${
            esPropietario ? '(Tú eres el propietario)' : ''
          }`,
        },
        { etiqueta: 'Categoría', valor: evento.categoria_nombre || evento.categoria_id },
        { etiqueta: 'Sede', valor: evento.sede_nombre || evento.sede_id },
        {
          etiqueta: 'Fecha de inicio',
          valor: new Date(evento.fecha_inicio).toLocaleString('es-CO'),
        },
        {
          etiqueta: 'Fecha de fin',
          valor: evento.fecha_fin
            ? new Date(evento.fecha_fin).toLocaleString('es-CO')
            : 'No definida',
        },
        { etiqueta: 'Estado', valor: evento.estado },
      ]
    : [];

  return (
    <div className="mx-auto max-w-xl p-6">
      <PageHeader titulo="Detalle de evento" />

      {error && <Alert tipo="error">{error}</Alert>}
      {cargando && <Spinner />}

      {evento && (
        <div className="mt-4 rounded-2xl border border-[#e9e4f0] bg-white p-6">
          <dl className="space-y-4">
            {filas.map((f) => (
              <div key={f.etiqueta}>
                <dt className="text-sm text-[#776d86]">{f.etiqueta}</dt>
                <dd className="font-medium text-[#241a36]">{f.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        {esPropietario && (
          <Link
            href={`/eventos/${evento.id}/editar`}
            className="rounded-[10px] bg-[#7138e8] px-4 py-2 text-sm font-medium text-white"
          >
            Editar
          </Link>
        )}
        <Link href="/eventos" className="px-4 py-2 text-sm font-medium text-[#776d86]">
          Volver a la lista
        </Link>
      </div>
    </div>
  );
}
