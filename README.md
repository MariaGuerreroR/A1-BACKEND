# AccesoSeguro Backend

Backend API para el sistema de autenticación AccesoSeguro.

## Características

- 🔐 Autenticación JWT
- 🗄️ Base de datos MongoDB Atlas
- 🛡️ Validación de datos robusta
- 🔒 Encriptación de contraseñas con bcrypt
- 🌐 CORS configurado para frontend
- ⚡ Express.js con middleware de seguridad

## Instalación

```bash
cd backend
npm install
```

## Variables de Entorno

Crea un archivo `.env` con:

```env
MONGODB_URI=mongodb+srv://mypersonalblog255:3226325537@mypersonalblog.jiu416h.mongodb.net/accesoseguro
JWT_SECRET=tu_clave_secreta_muy_segura_aqui_2024
PORT=5000
NODE_ENV=development
```

## Ejecutar el Servidor

```bash
# Desarrollo (con nodemon)
npm run dev

# Producción
npm start
```

## Endpoints API

### Autenticación

#### POST `/api/auth/register`
Registrar nuevo usuario

**Body:**
```json
{
  "username": "usuario123",
  "password": "contraseña123",
  "nombre": "Juan",
  "apellido": "Pérez",
  "cedula": "12345678",
  "fechaNacimiento": "1990-01-01"
}
```

#### POST `/api/auth/login`
Iniciar sesión

**Body:**
```json
{
  "username": "usuario123",
  "password": "contraseña123"
}
```

#### GET `/api/auth/verify`
Verificar token JWT

**Headers:**
```
Authorization: Bearer <token>
```

### Prueba

#### GET `/api/test`
Endpoint de prueba para verificar que el servidor funciona

## Validaciones

- **Username:** 3-30 caracteres, solo letras, números y guiones bajos
- **Password:** Mínimo 6 caracteres
- **Nombre/Apellido:** 2-50 caracteres, solo letras y espacios
- **Cédula:** 8-10 dígitos numéricos, único
- **Fecha de Nacimiento:** Usuario debe ser mayor de 18 años

## Seguridad

- Contraseñas hasheadas con bcrypt (salt rounds: 12)
- JWT con expiración de 7 días
- Validación de entrada robusta
- Manejo de errores seguro
- CORS configurado

## Base de Datos

El esquema de usuario incluye:
- `username` (único)
- `password` (hasheada)
- `nombre`
- `apellido`
- `cedula` (única)
- `fechaNacimiento`
- `createdAt` / `updatedAt` (automáticos)

## Estructura del Proyecto

```
backend/
├── models/
│   └── User.js          # Modelo de usuario
├── routes/
│   └── auth.js          # Rutas de autenticación
├── middleware/
│   └── auth.js          # Middleware de autenticación
├── .env                 # Variables de entorno
├── server.js            # Servidor principal
└── package.json         # Dependencias
```