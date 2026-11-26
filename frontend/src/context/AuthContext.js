'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { api, sesionStorage } from '@/lib/api';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';

const AuthContext = createContext(null);

const RUTAS_PUBLICAS = ['/login', '/registro'];

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    async function inicializarSesion() {
      const guardado = sesionStorage.obtenerUsuario();
      const token = sesionStorage.obtenerAccessToken();

      if (!token || !guardado) {
        setUsuario(null);
        setCargandoSesion(false);
        return;
      }

      setUsuario(guardado);

      try {
        const resp = await api.perfil();
        if (resp?.data) {
          setUsuario(resp.data);
          sesionStorage.guardarSesion({ usuario: resp.data });
        }
      } catch {
        sesionStorage.limpiarSesion();
        setUsuario(null);
      } finally {
        setCargandoSesion(false);
      }
    }

    inicializarSesion();
  }, []);

  // Guarda de rutas: redirige a /login si no está autenticado y trata de entrar a una ruta protegida
  useEffect(() => {
    if (cargandoSesion) return;
    const esPublica = RUTAS_PUBLICAS.includes(pathname);

    if (!usuario && !esPublica) {
      router.replace('/login');
    } else if (usuario && esPublica) {
      router.replace('/');
    }
  }, [usuario, cargandoSesion, pathname, router]);

  async function iniciarSesion(email, password) {
    const resp = await api.login({ email, password });
    sesionStorage.guardarSesion(resp.data);
    setUsuario(resp.data.usuario);
    router.push('/');
    return resp;
  }

  async function registrarCuenta(datos) {
    const resp = await api.registro(datos);
    sesionStorage.guardarSesion(resp.data);
    setUsuario(resp.data.usuario);
    router.push('/');
    return resp;
  }

  function cerrarSesion() {
    sesionStorage.limpiarSesion();
    setUsuario(null);
    router.push('/login');
  }

  const esPublica = RUTAS_PUBLICAS.includes(pathname);

  if (cargandoSesion) {
    return (
      <div className="py-12">
        <Spinner texto="Verificando sesión..." />
      </div>
    );
  }

  if (!usuario && !esPublica) {
    return (
      <div className="py-12">
        <Spinner texto="Redirigiendo al inicio de sesión..." />
      </div>
    );
  }

  // Guarda de autorización por rol en el frontend:
  // 1) /usuarios es exclusivo de 'admin'
  if (usuario && pathname.startsWith('/usuarios') && usuario.rol !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <Alert tipo="error" titulo="Acceso restringido (403 - Rol no autorizado)">
          El módulo de Gestión de Usuarios es exclusivo para el rol <strong>admin</strong>. Tu rol actual es{' '}
          <strong>{usuario.rol}</strong>.
        </Alert>
        <div className="mt-6">
          <Button href="/" variante="secundario">
            Volver al área de trabajo
          </Button>
        </div>
      </div>
    );
  }

  // 2) Formularios de creación/edición exclusivos de cada rol:
  const intentaMutacionCategoriasOSedes =
    (pathname.startsWith('/categorias/') || pathname.startsWith('/sedes/')) &&
    (pathname.endsWith('/nuevo') || pathname.endsWith('/editar'));
  if (usuario && intentaMutacionCategoriasOSedes && usuario.rol !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <Alert tipo="error" titulo="Acceso denegado (403)">
          Solo el rol <strong>admin</strong> puede crear o editar Sedes y Categorías. Los demás roles tienen acceso de solo consulta.
        </Alert>
        <div className="mt-6">
          <Button href="/" variante="secundario">
            Volver al área de trabajo
          </Button>
        </div>
      </div>
    );
  }

  const intentaMutacionEventos =
    pathname.startsWith('/eventos/') && (pathname.endsWith('/nuevo') || pathname.endsWith('/editar'));
  if (usuario && intentaMutacionEventos && usuario.rol !== 'organizador') {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <Alert tipo="error" titulo="Acceso denegado (403)">
          Solo el rol <strong>organizador</strong> puede crear o editar Eventos. Tu rol actual (<strong>{usuario.rol}</strong>) tiene acceso de solo consulta.
        </Alert>
        <div className="mt-6">
          <Button href="/eventos" variante="secundario">
            Volver a eventos
          </Button>
        </div>
      </div>
    );
  }

  const intentaMutacionTiposEntrada =
    pathname.startsWith('/tipos-entrada/') && (pathname.endsWith('/nuevo') || pathname.endsWith('/editar'));
  if (usuario && intentaMutacionTiposEntrada && usuario.rol !== 'taquilla') {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <Alert tipo="error" titulo="Acceso denegado (403)">
          Solo el rol <strong>taquilla</strong> puede crear o editar Tipos de entrada. Tu rol actual (<strong>{usuario.rol}</strong>) tiene acceso de solo consulta.
        </Alert>
        <div className="mt-6">
          <Button href="/tipos-entrada" variante="secundario">
            Volver a tipos de entrada
          </Button>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        iniciarSesion,
        registrarCuenta,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
