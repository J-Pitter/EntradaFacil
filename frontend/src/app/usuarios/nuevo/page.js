'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import PageHeader from '@/components/ui/PageHeader';
import Alert from '@/components/ui/Alert';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';

const ROLES = ['organizador', 'taquilla', 'admin'];

export default function NuevoUsuarioPage() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState('organizador');

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  async function manejarEnvio(e) {
    e.preventDefault();
    setError('');
    setExito('');

    if (nombre.trim() === '') {
      setError('El nombre es obligatorio');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Escribe un correo válido (ejemplo: nombre@correo.com)');
      return;
    }
    if (contrasena.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (!/^\d{7,15}$/.test(telefono.trim())) {
      setError('El teléfono debe tener solo números (entre 7 y 15 dígitos)');
      return;
    }

    setEnviando(true);
    try {
      await api.crear('usuarios', {
        nombre: nombre.trim(),
        email: email.trim().toLowerCase(),
        password: contrasena,
        telefono: telefono.trim(),
        rol,
      });
      setExito(`Usuario "${nombre.trim()}" creado correctamente con el rol "${rol}"`);
      setNombre('');
      setEmail('');
      setContrasena('');
      setTelefono('');
      setRol('organizador');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <PageHeader titulo="Nuevo usuario" />

      {error && <Alert tipo="error">{error}</Alert>}
      {exito && <Alert tipo="exito">{exito}</Alert>}

      <form onSubmit={manejarEnvio} className="mt-4 space-y-4">
        <FormField
          etiqueta="Nombre completo"
          valor={nombre}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <FormField
          etiqueta="Correo electrónico"
          tipo="email"
          type="email"
          valor={email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <FormField
          etiqueta="Contraseña (mínimo 6 caracteres, se cifrará con bcrypt)"
          tipo="password"
          type="password"
          valor={contrasena}
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
        />
        <FormField
          etiqueta="Teléfono (solo números)"
          tipo="tel"
          type="tel"
          valor={telefono}
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
        />

        <div>
          <label htmlFor="rol" className="mb-1 block text-sm font-medium text-[#241a36]">
            Rol asignado
          </label>
          <select
            id="rol"
            value={rol}
            onChange={(e) => setRol(e.target.value)}
            className="w-full rounded-[10px] border border-[#e9e4f0] bg-white px-3 py-3 text-[#241a36]"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={enviando}>
            {enviando ? 'Guardando...' : 'Guardar'}
          </Button>
          <Link href="/usuarios" className="px-4 py-2 text-sm font-medium text-[#776d86]">
            Volver a la lista
          </Link>
        </div>
      </form>
    </div>
  );
}
