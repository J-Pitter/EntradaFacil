'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Badge from '@/components/ui/Badge';

export default function Navbar() {
  const pathname = usePathname();
  const { usuario, cerrarSesion } = useAuth() || {};
  const [abierto, setAbierto] = useState(false);

  const esActivo = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  // Menú personalizado según el rol del usuario autenticado (Punto 3.4)
  const enlaces = usuario
    ? [
        { href: '/', texto: 'Área de trabajo', visible: true },
        { href: '/eventos', texto: 'Eventos', visible: true },
        { href: '/tipos-entrada', texto: 'Tipos de entrada', visible: true },
        { href: '/sedes', texto: 'Sedes', visible: true },
        { href: '/categorias', texto: 'Categorías', visible: true },
        // Gestión de Usuarios solo aparece en el menú para el rol 'admin'
        { href: '/usuarios', texto: 'Usuarios', visible: usuario.rol === 'admin' },
      ].filter((e) => e.visible)
    : [
        { href: '/login', texto: 'Iniciar sesión' },
        { href: '/registro', texto: 'Registrarse' },
      ];

  return (
    <header className="relative border-b border-borde bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href={usuario ? '/' : '/login'} className="text-2xl font-extrabold tracking-tight text-primario">
          EntradaFácil
        </Link>

        <button className="md:hidden" onClick={() => setAbierto(!abierto)} aria-label="Abrir menú">
          ☰
        </button>

        <nav
          className={`${
            abierto ? 'flex' : 'hidden'
          } absolute left-0 right-0 top-full z-40 flex-col gap-2 bg-white p-4 shadow md:static md:flex md:flex-row md:items-center md:p-0 md:shadow-none`}
        >
          {enlaces.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              onClick={() => setAbierto(false)}
              className={`rounded-boton px-3.5 py-2 text-sm font-semibold ${
                esActivo(e.href)
                  ? 'bg-primario-suave text-primario'
                  : 'text-texto-suave hover:text-primario'
              }`}
            >
              {e.texto}
            </Link>
          ))}

          {usuario && (
            <div className="mt-2 flex items-center gap-3 border-t border-borde pt-3 md:ml-3 md:mt-0 md:border-l md:border-t-0 md:pl-4 md:pt-0">
              <div className="text-right">
                <p className="text-xs font-bold text-texto">{usuario.nombre}</p>
                <Badge tipo="morado">Rol: {usuario.rol}</Badge>
              </div>
              <button
                type="button"
                onClick={cerrarSesion}
                className="rounded-boton border border-borde px-3 py-2 text-xs font-semibold text-peligro transition hover:bg-peligro-fondo"
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
