# Plataforma de Gestión Clínica y Seguimiento de Pacientes

Aplicación web para la gestión de una clínica: pacientes, citas, historial clínico y panel de control. Usa Node.js + Express en el backend, PostgreSQL para datos relacionales, MongoDB para el historial clínico, GraphQL, WebSockets y autenticación JWT.

---

## Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior
- [Docker](https://www.docker.com/) con Docker Compose v2
- npm (incluido con Node.js)

---

## Estructura del proyecto

```
.
├── backend/          # Servidor Express (API REST, GraphQL, WebSocket)
├── cliente/          # Frontend estático (HTML, CSS, JS)
├── BBDD/             # Datos de prueba (SQL) y historial JSON
└── docker-compose.yml
```

---

## Puesta en marcha

### 1. Levantar las bases de datos con Docker

```bash
docker compose up -d
```

Esto levanta:
- **PostgreSQL 16** en `localhost:5432`
- **MongoDB 7** en `localhost:27017`

Los datos persisten en volúmenes Docker entre reinicios.

### 2. Configurar las variables de entorno

```bash
cp backend/.env.example backend/.env
```

El `.env.example` ya tiene las credenciales correctas para los contenedores Docker.

```env
PUERTO=3000

DB_HOST=localhost
DB_PUERTO=5432
DB_NOMBRE=clinica_db
DB_USUARIO=clinica_user
DB_CONTRASENA=clinica_pass

MONGO_URI=mongodb://localhost:27017/clinica

JWT_SECRETO=cambia_esto_por_algo_muy_secreto_123
```

### 3. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 4. Arrancar el servidor

**Modo desarrollo** (reinicio automático con nodemon):

```bash
npm run dev
```



## Acceso a la aplicación

| Recurso | URL |
|---|---|
| Aplicación web | http://localhost:3000 |
| API REST | http://localhost:3000/api |
| GraphQL (GraphiQL) | http://localhost:3000/graphql |

### Credenciales iniciales

| Campo | Valor |
|---|---|
| Email | admin@clinica.com |
| Contraseña | admin123 |

> Cambia la contraseña tras el primer inicio de sesión.

---

## Datos de prueba adicionales

Para cargar usuarios, pacientes y citas de ejemplo, arranca el servidor primero (crea las tablas) y luego ejecuta:

```bash
psql -U clinica_user -d clinica_db -h localhost -f BBDD/clinica.sql
```

Te pedirá la contraseña: `clinica_pass`

---

## Gestión de Docker

```bash
# Ver logs de las bases de datos
docker compose logs -f

# Parar los contenedores
docker compose stop

# Parar y borrar contenedores (conserva los datos)
docker compose down

# Parar y borrar todo, incluidos los datos
docker compose down -v
```

---

## Endpoints principales de la API REST

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/pacientes` | Listar pacientes |
| POST | `/api/pacientes` | Crear paciente |
| GET | `/api/citas` | Listar citas |
| POST | `/api/citas` | Crear cita |
| GET | `/api/historial/:pacienteId` | Historial clínico |

---

## Tecnologías

- **Backend:** Node.js, Express, Sequelize (PostgreSQL), Mongoose (MongoDB)
- **API:** REST + GraphQL (`express-graphql`)
- **Tiempo real:** WebSockets (`ws`)
- **Autenticación:** JWT (`jsonwebtoken`), bcrypt
- **Frontend:** HTML5, CSS3, JavaScript vanilla
- **Infraestructura:** Docker Compose (PostgreSQL 16, MongoDB 7)
