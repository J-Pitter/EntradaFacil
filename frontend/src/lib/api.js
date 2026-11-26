const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Claves de almacenamiento local para tokens y sesión
const ACCESS_TOKEN_KEY = 'ef_access_token';
const REFRESH_TOKEN_KEY = 'ef_refresh_token';
const USUARIO_KEY = 'ef_usuario';

export const sesionStorage = {
  obtenerAccessToken: () => (typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null),
  obtenerRefreshToken: () => (typeof window !== 'undefined' ? localStorage.getItem(REFRESH_TOKEN_KEY) : null),
  obtenerUsuario: () => {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(USUARIO_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  guardarSesion: ({ accessToken, refreshToken, usuario }) => {
    if (typeof window === 'undefined') return;
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    if (usuario) localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
  },
  limpiarSesion: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
  },
};

// Función para renovar el accessToken automáticamente usando el refreshToken cuando expira
async function intentarRenovarToken() {
  const refreshToken = sesionStorage.obtenerRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      sesionStorage.limpiarSesion();
      return null;
    }

    sesionStorage.guardarSesion({
      accessToken: json.data.accessToken,
      usuario: json.data.usuario,
    });
    return json.data.accessToken;
  } catch {
    sesionStorage.limpiarSesion();
    return null;
  }
}

async function request(path, options = {}, reintento = false) {
  const token = sesionStorage.obtenerAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  // Si el access token expiró (401) y tenemos refresh token, renovamos automáticamente una vez
  if (res.status === 401 && !reintento && !path.startsWith('/api/auth/login') && !path.startsWith('/api/auth/refresh')) {
    const nuevoToken = await intentarRenovarToken();
    if (nuevoToken) {
      return request(path, options, true);
    }
  }

  const json = await res.json();
  if (!res.ok) {
    const error = new Error(json.message || 'Ocurrió un error en la petición');
    error.status = res.status;
    throw error;
  }
  return json;
}

export const api = {
  listar: (r) => request(`/api/${r}`),
  obtener: (r, id) => request(`/api/${r}/${id}`),
  crear: (r, datos) => request(`/api/${r}`, { method: 'POST', body: JSON.stringify(datos) }),
  actualizar: (r, id, datos) => request(`/api/${r}/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),
  eliminar: (r, id) => request(`/api/${r}/${id}`, { method: 'DELETE' }),
  // Endpoints de autenticación
  login: (credenciales) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(credenciales) }),
  registro: (datos) => request('/api/auth/registro', { method: 'POST', body: JSON.stringify(datos) }),
  perfil: () => request('/api/auth/perfil'),
  renovarSesion: intentarRenovarToken,
};
