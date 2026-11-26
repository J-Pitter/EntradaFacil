'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';

const CUENTAS_DEMO = [
  {
    etiqueta: 'Administrador',
    rol: 'admin',
    email: 'admin@entradafacil.com',
    password: 'admin123',
    detalle: 'Gestiona Usuarios + Sedes y Categorías',
  },
  {
    etiqueta: 'Organizador 1 (Laura)',
    rol: 'organizador',
    email: 'laura@example.com',
    password: '123456',
    detalle: 'Propietaria de Eventos #1 y #2',
  },
  {
    etiqueta: 'Organizador 2 (Carlos)',
    rol: 'organizador',
    email: 'carlos@example.com',
    password: '123456',
    detalle: 'Propietario de Evento #3',
  },
  {
    etiqueta: 'Gestor Taquilla (Valeria)',
    rol: 'taquilla',
    email: 'taquilla@example.com',
    password: '123456',
    detalle: 'Gestiona Tipos de Entrada',
  },
];

export default function LoginPage() {
  const { iniciarSesion } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y tu contraseña');
      return;
    }

    setEnviando(true);
    try {
      await iniciarSesion(email.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  function cargarDemo(cuenta) {
    setEmail(cuenta.email);
    setPassword(cuenta.password);
    setError('');
  }

  return (
    <div className="mx-auto max-w-4xl py-6">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="rounded-tarjeta border border-borde bg-white p-8">
          <h1 className="text-3xl font-extrabold tracking-tight">Iniciar sesión</h1>
          <p className="mt-2 text-sm text-texto-suave">
            Ingresa con tu cuenta para acceder a los módulos según tu rol en EntradaFácil.
          </p>

          {error && (
            <div className="mt-4">
              <Alert tipo="error">{error}</Alert>
            </div>
          )}

          <form onSubmit={manejarSubmit} className="mt-6 space-y-4">
            <FormField
              etiqueta="Correo electrónico"
              nombre="email"
              tipo="email"
              valor={email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
            />

            <FormField
              etiqueta="Contraseña"
              nombre="password"
              tipo="password"
              valor={password}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button type="submit" disabled={enviando} className="w-full">
              {enviando ? 'Verificando credenciales...' : 'Entrar al sistema'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-texto-suave">
            ¿No tienes cuenta?{' '}
            <Link href="/registro" className="font-semibold text-primario hover:underline">
              Regístrate aquí (Autorregistro)
            </Link>
          </p>
        </div>

        <div className="rounded-tarjeta border border-borde bg-white p-8">
          <h2 className="text-lg font-bold">Cuentas de prueba por rol</h2>
          <p className="mt-1 text-xs text-texto-suave">
            Haz clic en cualquiera de los roles para autocompletar sus credenciales y demostrar los permisos:
          </p>

          <div className="mt-4 space-y-3">
            {CUENTAS_DEMO.map((c) => (
              <button
                key={c.email}
                type="button"
                onClick={() => cargarDemo(c)}
                className="w-full rounded-boton border border-borde p-3.5 text-left transition hover:border-primario hover:bg-primario-suave/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-texto">{c.etiqueta}</span>
                  <Badge tipo="morado">Rol: {c.rol}</Badge>
                </div>
                <p className="mt-1 text-xs text-texto-suave">{c.detalle}</p>
                <p className="mt-1 font-mono text-[11px] text-primario">
                  {c.email} · clave: {c.password}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
