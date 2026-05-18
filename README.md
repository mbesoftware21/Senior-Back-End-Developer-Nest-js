# Sistema de Gestión de Órdenes — Prueba Técnica Senior Backend

![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white) ![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white) ![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white) ![Jest](https://img.shields.io/badge/-jest-%23C21325?style=for-the-badge&logo=jest&logoColor=white)

Solución a la Prueba Técnica **Senior Backend Engineer**. Dos microservicios desacoplados bajo **Arquitectura Hexagonal** con comunicación asíncrona TCP.

---

## Requisitos

- [Docker](https://docs.docker.com/get-docker/) instalado y corriendo.
- Node.js `v20+` (solo si deseas correr las pruebas fuera del contenedor).

---

## Levantar el proyecto

```bash
docker compose up --build
```

Esto levanta PostgreSQL, MongoDB, el servicio de Órdenes y el servicio de Auditoría. Los productos se insertan automáticamente en la base de datos al iniciar.

---

## Documentación de la API (Swagger)

| Servicio | URL |
| :--- | :--- |
| Orders | [http://localhost:3000/api](http://localhost:3000/api) |
| Audit | [http://localhost:3001/api](http://localhost:3001/api) |

### Autenticación

Todos los endpoints requieren el header `X-API-Key`. En Swagger, haz clic en **Authorize** e ingresa:

```
test-api-key-senior-nest
```

---

## Pruebas unitarias

```bash
npm install
npm run test:cov
```

---

## Variables de entorno

Se incluye el archivo `.env.example` con todas las variables necesarias para correr el proyecto fuera de Docker.

```bash
cp .env.example .env
```

El `docker-compose.yml` ya incluye los valores por defecto, por lo que **no es necesario crear el `.env` para la demo con Docker**.

---

## Estructura del proyecto

```
apps/
  orders/   → Servicio HTTP (PostgreSQL, puerto 3000)
  audit/    → Servicio TCP + HTTP (MongoDB, puertos 3001/3002)
```

---

## Decisiones de diseño

- **Arquitectura Hexagonal**: el dominio (entidades y puertos) está completamente aislado de la infraestructura. Los adaptadores implementan los puertos, lo que facilita cambiar la base de datos sin tocar la lógica de negocio.
- **Comunicación asíncrona TCP (Fire and Forget)**: el servicio de Órdenes emite eventos al servicio de Auditoría sin esperar respuesta, evitando acoplamiento y bloqueo del flujo principal.
- **Interceptor global de respuesta**: ambos servicios utilizan un `TransformInterceptor` que normaliza todas las respuestas HTTP bajo una estructura consistente `{ data, statusCode, timestamp }`.
- **Full-Text Search con `tsvector/tsquery`**: se eligió este motor nativo de PostgreSQL sobre `LIKE` para proveer búsquedas eficientes sin dependencias externas.
- **API Key Guard global**: protege todos los endpoints mediante un guard que valida el header `X-API-Key`, integrado en la documentación de Swagger.
