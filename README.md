# EntradaFácil — Tarea 4: Autenticación, Autorización y Gestión de Usuarios

Documento técnico y guía completa para el **Informe en PDF** y el **Video de Demostración** de la **Tarea 4** (*Programación 5 — Institución Universitaria Antonio José Camacho*).

---

## 1. Descripción de los Roles del Sistema y sus Permisos

El sistema **EntradaFácil** define tres (3) roles diferenciados en la columna `rol` de la tabla `usuarios`:

1. **`admin` (Administrador del Sistema):**
   - **Módulo transversal de administración:** Es el único rol con acceso al módulo de **Gestión de Usuarios** (`/api/usuarios` y `/usuarios`), donde puede crear usuarios, listarlos, consultar su detalle, actualizar sus datos, cambiar o promover su rol (`admin`, `organizador`, `taquilla`) y eliminarlos.
   - **Funcionalidad exclusiva de negocio:** **Gestionar Sedes y Categorías de Evento** (`/api/sedes` y `/api/categorias`). Únicamente el rol `admin` puede crear, editar y eliminar sedes y categorías.
2. **`organizador` (Organizador de Eventos):**
   - **Funcionalidad exclusiva de negocio con propiedad del recurso:** **Gestionar sus propios Eventos** (`/api/eventos` y `/eventos`). Puede registrar nuevos eventos bajo su perfil de organizador, consultar todos los eventos del sistema, y **editar o eliminar únicamente aquellos eventos de los cuales es propietario** (`organizador_id` vinculado a su `usuario_id`). Si intenta editar o eliminar un evento creado por otro organizador, el backend rechaza la petición con código **`403 Forbidden`**.
3. **`taquilla` (Gestor de Taquilla y Boletería):**
   - **Funcionalidad exclusiva de negocio:** **Gestionar Tipos de Entrada** (`/api/tipos-entrada` y `/tipos-entrada`). Es el único rol autorizado para crear, actualizar y eliminar las localidades, precios y cantidades disponibles de entradas para los eventos.

---

## 2. Modalidad Seleccionada para la Creación de Usuarios (Punto 3.2)

El grupo implementó un esquema combinado y seguro que soporta:
1. **Creación y administración completa por parte del Administrador (`/usuarios/nuevo` y `POST /api/usuarios`):** El usuario con rol `admin` puede crear cuentas asignándoles directamente cualquier rol (`admin`, `organizador` o `taquilla`), así como promover o cambiar el rol de usuarios existentes desde `/usuarios/[id]/editar` (`PUT /api/usuarios/:id`).
2. **Autorregistro controlado (`/registro` y `POST /api/auth/registro`):** Cualquier usuario nuevo puede registrarse por sí mismo en la plataforma únicamente con roles operativos (`organizador` por defecto o `taquilla`). El backend valida estrictamente que si alguien intenta enviarse `rol: "admin"` en el autorregistro, la solicitud sea rechazada con código **`403 Forbidden`**, impidiendo que un usuario se otorgue permisos administrativos sin autorización.

En todos los casos, las contraseñas se almacenan cifradas con **`bcrypt`** (10 rondas de sal) y el campo `password_hash` **jamás se incluye** en las respuestas JSON del API.

---

## 3. Tabla de Funcionalidades Exclusivas por Rol (Punto 3.3)

*(Tabla lista para copiar y pegar directamente en el Informe en PDF)*

| Rol | Funcionalidad exclusiva completa | Permisos del rol propietario | Permisos de los demás roles |
| :--- | :--- | :--- | :--- |
| **`admin`** | Gestionar **`sedes`** y **`categorias_evento`** *(además del módulo transversal de gestión de **`usuarios`**)* | Crear, listar, ver detalle, editar y eliminar **`sedes`** y **`categorias_evento`**. En **`usuarios`**: crear, listar, editar, promover rol y eliminar. | En **`sedes`** y **`categorias_evento`**: solo consulta (`GET`). En **`usuarios`**: sin acceso (`403 Forbidden`). |
| **`organizador`** | Gestionar sus **`eventos`** *(con validación de propiedad del recurso)* | Crear y consultar **`eventos`**; editar y eliminar **únicamente los `eventos` propios** (creados por su perfil de organizador). No puede editar ni eliminar eventos de otros organizadores (`403 Forbidden`). | Solo consulta (`GET`). Sin permiso para crear, editar o eliminar eventos (`403 Forbidden`). |
| **`taquilla`** | Gestionar **`tipos_entrada`** | Crear, listar, ver detalle, editar y eliminar **`tipos_entrada`** (localidades, precios y cupos de los eventos). | Solo consulta (`GET`). Sin permiso para crear, editar o eliminar tipos de entrada (`403 Forbidden`). |

---

## 4. Listado Completo de los Endpoints del Backend (Punto 4.2)

| Método HTTP | Ruta | Propósito | ¿Requiere Autenticación? | Roles Autorizados | Restricciones de Propiedad del Recurso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verificar estado del servidor API | No | Público | No aplica |
| `POST` | `/api/auth/login` | Iniciar sesión y generar `accessToken` + `refreshToken` | No | Público | Cuenta debe estar en estado `activo` |
| `POST` | `/api/auth/registro` | Autorregistro seguro de nuevos usuarios | No | Público | Prohibido asignarse rol `admin` (`403`) |
| `POST` | `/api/auth/refresh` | Renovar `accessToken` usando exclusivamente el `refreshToken` | Sí (`refreshToken`) | Todos (`admin`, `organizador`, `taquilla`) | Solo el titular del `refreshToken` |
| `GET` | `/api/auth/perfil` | Obtener datos del usuario autenticado en sesión | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | Solo devuelve su propio perfil |
| `GET` | `/api/usuarios` | Listar todos los usuarios registrados (sin `password_hash`) | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `GET` | `/api/usuarios/:id` | Consultar detalle de un usuario por ID | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `POST` | `/api/usuarios` | Crear un nuevo usuario con contraseña cifrada en `bcrypt` | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `PUT` | `/api/usuarios/:id` | Actualizar datos, contraseña o promover/cambiar rol de usuario | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `DELETE` | `/api/usuarios/:id` | Eliminar un usuario del sistema | Sí (`accessToken`) | Exclusivo: `admin` | No puede autoeliminarse en sesión |
| `GET` | `/api/sedes` | Listar todas las sedes | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `GET` | `/api/sedes/:id` | Consultar detalle de una sede | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `POST` | `/api/sedes` | Crear una nueva sede | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `PUT` | `/api/sedes/:id` | Actualizar una sede existente | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `DELETE` | `/api/sedes/:id` | Eliminar una sede | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `GET` | `/api/categorias` | Listar todas las categorías de eventos | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `GET` | `/api/categorias/:id` | Consultar detalle de una categoría | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `POST` | `/api/categorias` | Crear una nueva categoría de evento | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `PUT` | `/api/categorias/:id` | Actualizar una categoría existente | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `DELETE` | `/api/categorias/:id` | Eliminar una categoría de evento | Sí (`accessToken`) | Exclusivo: `admin` | No aplica |
| `GET` | `/api/eventos` | Listar todos los eventos con su organizador, sede y categoría | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `GET` | `/api/eventos/:id` | Consultar detalle de un evento por ID | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `POST` | `/api/eventos` | Registrar un nuevo evento | Sí (`accessToken`) | Exclusivo: `organizador` | Se asigna automáticamente al perfil de organizador del usuario autenticado |
| `PUT` | `/api/eventos/:id` | Actualizar un evento existente | Sí (`accessToken`) | Exclusivo: `organizador` | **Sí:** `evento.organizador_usuario_id === req.usuario.id` (si pertenece a otro organizador retorna `403`) |
| `DELETE` | `/api/eventos/:id` | Eliminar un evento | Sí (`accessToken`) | Exclusivo: `organizador` | **Sí:** `evento.organizador_usuario_id === req.usuario.id` (si pertenece a otro organizador retorna `403`) |
| `GET` | `/api/tipos-entrada` | Listar todos los tipos de entrada | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `GET` | `/api/tipos-entrada/:id` | Consultar detalle de un tipo de entrada | Sí (`accessToken`) | Todos (`admin`, `organizador`, `taquilla`) | No aplica |
| `POST` | `/api/tipos-entrada` | Crear un nuevo tipo de entrada para un evento | Sí (`accessToken`) | Exclusivo: `taquilla` | No aplica |
| `PUT` | `/api/tipos-entrada/:id` | Actualizar precio o cupos de un tipo de entrada | Sí (`accessToken`) | Exclusivo: `taquilla` | No aplica |
| `DELETE` | `/api/tipos-entrada/:id` | Eliminar un tipo de entrada | Sí (`accessToken`) | Exclusivo: `taquilla` | No aplica |

---

## 5. Diagrama Final de la Base de Datos y Casos de Uso

### 5.1 Diagrama Entidad-Relación (Base de Datos PostgreSQL)

```mermaid
erDiagram
    USUARIOS ||--o| ORGANIZADORES : "tiene perfil (usuario_id)"
    ORGANIZADORES ||--o{ EVENTOS : "es propietario (organizador_id)"
    CATEGORIAS_EVENTO ||--o{ EVENTOS : "clasifica (categoria_id)"
    SEDES ||--o{ EVENTOS : "aloja (sede_id)"
    EVENTOS ||--o{ TIPOS_ENTRADA : "ofrece (evento_id)"

    USUARIOS {
        int id PK
        varchar nombre
        varchar email UK
        varchar password_hash
        varchar telefono
        varchar rol "admin | organizador | taquilla"
        timestamp fecha_registro
        varchar estado "activo | inactivo"
    }
    ORGANIZADORES {
        int id PK
        int usuario_id FK, UK
        varchar nombre_empresa
        text descripcion
        boolean verificado
    }
    CATEGORIAS_EVENTO {
        int id PK
        varchar nombre UK
    }
    SEDES {
        int id PK
        varchar nombre
        varchar direccion
        varchar ciudad
        int capacidad
    }
    EVENTOS {
        int id PK
        int organizador_id FK
        int categoria_id FK
        int sede_id FK
        varchar titulo
        text descripcion
        timestamp fecha_inicio
        timestamp fecha_fin
        varchar estado
    }
    TIPOS_ENTRADA {
        int id PK
        int evento_id FK
        varchar nombre
        numeric precio
        int cantidad_disponible
        int cantidad_vendida
    }
```

### 5.2 Diagrama de Casos de Uso "Cero" por Rol

```mermaid
flowchart LR
    Admin["Rol: admin"]
    Org["Rol: organizador"]
    Taq["Rol: taquilla"]

    subgraph Sistema_EntradaFacil["Sistema EntradaFácil (JWT + RBAC)"]
        UC_Auth["Iniciar Sesión y Renovar Token JWT"]
        UC_Users["Gestionar Usuarios y Roles (Transversal)"]
        UC_Sedes["Gestionar Sedes y Categorías (CRUD)"]
        UC_Eventos["Registrar y Editar Mis Propios Eventos (Propiedad)"]
        UC_Entradas["Gestionar Tipos de Entrada y Precios (CRUD)"]
        UC_Consulta["Consultar Catálogo General (Solo Lectura)"]
    end

    Admin --> UC_Auth
    Admin --> UC_Users
    Admin --> UC_Sedes
    Admin --> UC_Consulta

    Org --> UC_Auth
    Org --> UC_Eventos
    Org --> UC_Consulta

    Taq --> UC_Auth
    Taq --> UC_Entradas
    Taq --> UC_Consulta
```

---

## 6. Explicación Breve de la Arquitectura Final Implementada

1. **Backend (Node.js + Express.js + PostgreSQL con `pg`):**
   - **`config/db.js`:** Pool de conexión a PostgreSQL parametrizado mediante variables de entorno (`dotenv`).
   - **`middlewares/authMiddleware.js`:**
     - `verificarAutenticacion`: Valida la firma del `accessToken` con `JWT_ACCESS_SECRET` y verifica que `decoded.tipo === 'access'` (rechazando con **`401 Unauthorized`** tokens ausentes, expirados o intentos de usar un `refreshToken` en rutas protegidas).
     - `autorizarRoles(...roles)`: Verifica si el rol del usuario autenticado pertenece a los roles permitidos; en caso contrario retorna **`403 Forbidden`**.
   - **`models/`:** Consultas SQL puras parametrizadas (`$1`, `$2`). El modelo `usuarioModel.js` excluye explícitamente `password_hash` en todas las consultas de salida.
   - **`controllers/`:** Lógica de negocio, cifrado con `bcrypt.hash(..., 10)`, emisión de `accessToken` y `refreshToken`, y validación de propiedad del recurso en `eventoController.js` (`evento.organizador_usuario_id === req.usuario.id`).
   - **`routes/`:** Definición de endpoints REST protegiendo cada ruta con `verificarAutenticacion` y `autorizarRoles`.
2. **Frontend (Next.js App Router + Tailwind CSS):**
   - **`lib/api.js`:** Cliente HTTP centralizado que inyecta automáticamente `Authorization: Bearer <accessToken>` y, ante un `401`, invoca `POST /api/auth/refresh` con el `refreshToken` para renovar la sesión de forma transparente.
   - **`context/AuthContext.js`:** Proveedor de sesión y **Guarda de Rutas** que redirige usuarios no autenticados a `/login` y bloquea con alerta `403` el acceso a rutas o formularios no autorizados para el rol activo.
   - **`components/layout/Navbar.js` y `components/ui/`:** Menú dinámico personalizado según el rol autenticado y tabla `DataTable` que oculta acciones de edición/eliminación cuando el rol no es propietario del recurso.

---

## 7. Mecanismo de Creación del Primer Usuario (`seed:admin`)

Para crear el primer usuario Administrador del sistema con permisos completos sin exponer credenciales fijas en el código fuente:
1. En `backend/.env` se configuran las variables `ADMIN_NOMBRE`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
2. Se ejecuta el script de inicialización:
   ```bash
   cd backend
   npm run seed:admin
   ```
3. El script `backend/src/seedAdmin.js` cifra la contraseña con `bcrypt` (10 rondas de sal) e inserta (o actualiza) el usuario con `rol = 'admin'` y `estado = 'activo'` en PostgreSQL.

### Credenciales Iniciales de Prueba (Para Revisión y Video)

| Rol | Correo Electrónico | Contraseña | Propósito en la demostración |
| :--- | :--- | :--- | :--- |
| **`admin`** | `admin@entradafacil.com` | `admin123` | Gestionar Usuarios (crear/promover roles) + CRUD exclusivo de Sedes y Categorías |
| **`organizador`** (Propietario 1) | `laura@example.com` | `123456` | Crear eventos y editar/eliminar sus propios eventos (Eventos #1 y #2). No puede editar el Evento #3 de Carlos |
| **`organizador`** (Propietario 2) | `carlos@example.com` | `123456` | Propietario del Evento #3 ("Las horas azules"). No puede editar los Eventos #1 y #2 de Laura |
| **`taquilla`** | `taquilla@example.com` | `123456` | CRUD exclusivo de Tipos de Entrada (`/tipos-entrada`) |

---

## 8. Guía Detallada de Instalación y Configuración Local

1. **Base de datos PostgreSQL:**
   - Crear la base de datos `entradafacil` en PostgreSQL.
   - Ejecutar el script SQL unificado:
     ```bash
     psql -U postgres -h localhost -d entradafacil -f backend/database/entradafacil_completo.sql
     ```
2. **Configuración y ejecución del Backend:**
   - Entrar a la carpeta `backend/`:
     ```bash
     cd backend
     cp .env.example .env
     ```
   - Completar en `.env` las variables `DB_PASSWORD`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` y `ADMIN_PASSWORD`.
   - Instalar dependencias, inicializar el primer usuario administrador y arrancar el servidor en el puerto `4000`:
     ```bash
     npm install
     npm run seed:admin
     npm run dev
     ```
3. **Configuración y ejecución del Frontend:**
   - Entrar a la carpeta `frontend/`:
     ```bash
     cd frontend
     cp .env.example .env.local
     ```
   - Verificar que `.env.local` contenga `NEXT_PUBLIC_API_URL=http://localhost:4000`.
   - Instalar dependencias y arrancar Next.js en `http://localhost:3000`:
     ```bash
     npm install
     npm run dev
     ```
