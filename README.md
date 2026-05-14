# Order Management System — Senior Backend Challenge

Bilingual documentation (ES/EN) for the technical challenge at Team 360 Staffing.
*Documentación bilingüe para la prueba técnica (Senior Backend).*

## 1. Overview / Resumen 🚀
This system is a robust, production-ready backend consisting of two asynchronous microservices communicating via TCP.
*Este sistema consiste en dos microservicios que se comunican internamente de forma asíncrona mediante TCP.*

1. **Orders Service**: Manages order CRUD, complex state transitions, and stock validation. Uses **PostgreSQL** + NestJS.
2. **Audit Service**: Tracks all status changes from the Orders Service in an immutable log. Uses **MongoDB** + NestJS.

## 2. Architecture / Arquitectura 🏗️
The project was entirely built using **Strict Hexagonal Architecture (Ports and Adapters)** and SOLID Principles.

- **Domain Layer (`domain/`)**: Completely isolated from external libraries (No NestJS, No DB). It contains the pure `Order` entity and the strict State Machine logic.
- **Application Layer (`application/use-cases/`)**: Orchestrates the execution flow using pure Business Rules.
- **Infrastructure Layer (`infrastructure/`)**: Contains implementation details (TypeORM for Postgres, TCP Client Proxy for Microservices).
- **Presentation Layer**: Handles incoming HTTP requests and API Key validation.

### Design Patterns Used
- **Inversion of Control (IoC) & Dependency Injection**: Repositories and Loggers are mocked via Interfaces (`IOrderRepository`, `IAuditLogger`).
- **Event-Driven Choreography (Fire and Forget)**: The Orders Service acts autonomously and simply emits a TCP event (`audit.log.created`) to the Audit Logger without synchronous coupling.

## 3. Core Logic (State Machine) ⚙️
Las órdenes están blindadas por una máquina de estados estricta en la capa de dominio:
- `PENDING` -> `PROCESSING`
- `PROCESSING` -> `SHIPPED` | `CANCELLED`
- `SHIPPED` -> `DELIVERED`
*Cualquier otra transición arrojará una excepción de dominio inmediata.*

## 4. Bonus Features Implemented 🌟
1. **API Key Security**: Endpoints guarded by an `ApiKeyGuard` expecting the `X-API-Key` header.
2. **Full-Text Search (PostgreSQL)**: Integrated native PostgreSQL `to_tsvector` and `to_tsquery` inside the TypeORM adapter for lightning-fast pattern searching across orders.

## 5. Setup & Running / Instalación 🐳
1. Ensure Docker and Docker Compose are installed.
2. Run the environment (Spins up Postgres and MongoDB):
   ```bash
   docker-compose up -d
   ```
3. Copy `.env` file (if not present) and run both microservices:
   ```bash
   # Terminal 1 - Orders Service
   npm run start:dev orders

   # Terminal 2 - Audit Service
   npm run start:dev audit
   ```

*La prueba técnica está estructurada y pensada netamente para Seniority enfocada en mantenibilidad.*
