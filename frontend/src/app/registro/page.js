'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';

export default function RegistroPage() {
  const { registrarCuenta } = useAuth();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState('organizador');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');

    if (!nombre.trim() || !email.trim() || !password) {
      setError('Nombre, correo y contraseña son obligatorios');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setEnviando(true);
    try {
      await registrarCuenta({
        nombre: nombre.trim(),
        email: email.trim().toLowerCase(),
        password,
        telefono: telefono.trim(),
        rol,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl py-6">
      <div className="rounded-tarjeta border border-borde bg-white p-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Crear cuenta</h1>
        <p className="mt-2 text-sm text-texto-suave">
          Autorregistro seguro: puedes registrarte con rol operativo (Organizador o Taquilla). Los permisos de
          Administrador solo pueden ser otorgados por otro Administrador.
        </p>

        {error && (
          <div className="mt-4">
            <Alert tipo="error">{error}</Alert>
          </div>
        )}

        <form onSubmit={manejarSubmit} className="mt-6 space-y-4">
          <FormField
            etiqueta="Nombre completo"
            nombre="nombre"
            valor={nombre}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />

          <FormField
            etiqueta="Correo electrónico"
            nombre="email"
            tipo="email"
            valor={email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <FormField
            etiqueta="Contraseña (mínimo 6 caracteres)"
            nombre="password"
            tipo="password"
            valor={password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <FormField
            etiqueta="Teléfono"
            nombre="telefono"
            tipo="tel"
            valor={telefono}
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />

          <div>
            <label htmlFor="rol" className="mb-2 block text-xs font-semibold">
              Rol solicitado (Controlado por el backend)
            </label>
            <select
              id="rol"
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className="h-12 w-full rounded-boton border border-borde bg-white px-4 text-sm outline-none focus:border-primario"
            >
              <option value="organizador">organizador (Gestionar mis propios eventos)</option>
              <option value="taquilla">taquilla (Gestionar tipos de entrada)</option>
            </select>
          </div>

          <Button type="submit" disabled={enviando} className="w-full">
            {enviando ? 'Registrando cuenta...' : 'Registrarme'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-texto-suave">
          ¿Ya tienes una cuenta?{' '}
          <Link href="/login" className="font-semibold text-primario hover:underline">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
