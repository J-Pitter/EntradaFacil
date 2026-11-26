'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Badge from '@/components/ui/Badge';

const DESCRIPCION_ROL = {
  admin:
    'Como Administrador gestionas de forma exclusiva las Sedes y Categorías de eventos, además del módulo transversal de Gestión de Usuarios.',
  organizador:
    'Como Organizador tu funcionalidad exclusiva es crear y administrar tus propios Eventos (validación de propiedad del recurso).',
  taquilla:
    'Como Gestor de Taquilla tu funcionalidad exclusiva es crear, editar y eliminar los Tipos de Entrada y precios de los eventos.',
};

export default function AreaDeTrabajo() {
  const { usuario } = useAuth();
  const rol = usuario?.rol;

  const modulos = [
    {
      href: '/eventos',
      titulo: 'Eventos',
      texto: 'Registra eventos y administra únicamente aquellos donde eres el organizador propietario.',
      nuevo: '/eventos/nuevo',
      accion: 'Nuevo evento',
      rolPropietario: 'organizador',
      etiquetaRol: 'Exclusivo: organizador (con propiedad)',
      puedeCrear: rol === 'organizador',
      visible: true,
    },
    {
      href: '/tipos-entrada',
      titulo: 'Tipos de entrada',
      texto: 'Configura localidades, precios y aforos disponibles para cada evento.',
      nuevo: '/tipos-entrada/nuevo',
      accion: 'Nuevo tipo de entrada',
      rolPropietario: 'taquilla',
      etiquetaRol: 'Exclusivo: taquilla',
      puedeCrear: rol === 'taquilla',
      visible: true,
    },
    {
      href: '/sedes',
      titulo: 'Sedes',
      texto: 'Administra los escenarios, direcciones, ciudades y capacidades máximas.',
      nuevo: '/sedes/nuevo',
      accion: 'Nueva sede',
      rolPropietario: 'admin',
      etiquetaRol: 'Exclusivo: admin',
      puedeCrear: rol === 'admin',
      visible: true,
    },
    {
      href: '/categorias',
      titulo: 'Categorías',
      texto: 'Organiza el catálogo de temáticas oficiales para clasificar los eventos.',
      nuevo: '/categorias/nuevo',
      accion: 'Nueva categoría',
      rolPropietario: 'admin',
      etiquetaRol: 'Exclusivo: admin',
      puedeCrear: rol === 'admin',
      visible: true,
    },
    {
      href: '/usuarios',
      titulo: 'Gestión de Usuarios',
      texto: 'Módulo transversal de administración: crea cuentas, asigna o promueve roles y administra estados.',
      nuevo: '/usuarios/nuevo',
      accion: 'Nuevo usuario',
      rolPropietario: 'admin',
      etiquetaRol: 'Solo Administrador',
      puedeCrear: rol === 'admin',
      visible: rol === 'admin',
    },
  ].filter((m) => m.visible);

  return (
    <>
      <div className="rounded-tarjeta border border-borde bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Hola, {usuario?.nombre || 'Usuario'}
            </h1>
            <p className="mt-1 text-sm text-texto-suave">
              {DESCRIPCION_ROL[rol] || 'Panel de gestión de EntradaFácil.'}
            </p>
          </div>
          <Badge tipo="morado">Rol activo: {rol}</Badge>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {modulos.map((m) => (
          <div key={m.href} className="rounded-tarjeta border border-borde bg-white p-6">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-xl font-bold">{m.titulo}</h2>
              <Badge tipo={m.puedeCrear ? 'activo' : 'inactivo'}>{m.etiquetaRol}</Badge>
            </div>
            <p className="mt-2 text-sm text-texto-suave">{m.texto}</p>

            <div className="mt-5 flex items-center justify-between border-t border-borde pt-5">
              <Link
                href={m.href}
                className="rounded-boton bg-primario px-5 py-3 text-sm font-semibold text-white"
              >
                {m.puedeCrear ? 'Gestionar' : 'Consultar'}
              </Link>
              {m.puedeCrear ? (
                <Link href={m.nuevo} className="text-sm font-semibold text-primario">
                  + {m.accion}
                </Link>
              ) : (
                <span className="text-xs font-medium text-texto-suave">Solo lectura para tu rol</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
