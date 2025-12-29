# NestJS Clean Starter 2025 (Prisma + Multi-DB)

Starter listo para producción con arquitectura limpia (domain/application/infrastructure/presentation), Prisma, JWT + refresh tokens, logging estructurado, Swagger, validación, rate limiting y testing.

## 🧱 Arquitectura (Clean / Hexagonal ligera)

```
Request -> Controller -> UseCase -> Repository(Port) -> Adapter(Prisma) -> DB
                      -> Domain(Entity/VO)
```

```
src/
  common/                 # cross-cutting: filtros, interceptors, dto shared
  config/                 # env validation
  infrastructure/         # adaptadores infra (Prisma)
  modules/
    users/
      domain/
      application/
      infrastructure/
      presentation/
    auth/
      application/
      infrastructure/
      presentation/
```

## ✅ Requisitos cubiertos
- NestJS 11 + TypeScript
- Prisma ORM con repositorios desacoplados
- Multi-DB (PostgreSQL, MySQL/MariaDB, SQL Server, SQLite)
- JWT access + refresh (con rotación) + hashing seguro (argon2)
- Logging estructurado (Pino) con requestId
- Validación global + respuestas uniformes
- Swagger en `/docs`, versionado `/api/v1`
- Tests unitarios y e2e

## ⚙️ Configuración

Copia `.env.example` a `.env` y ajusta valores.

```bash
cp .env.example .env
```

### Multi-DB
- `DATABASE_PROVIDER` selecciona el provider de Prisma (`postgresql`, `mysql`, `sqlserver`, `sqlite`).
- `DATABASE_URL` debe ser compatible con el provider seleccionado.

> Nota: algunos motores requieren ajustes específicos. Para producción, recomendamos generar migraciones por proveedor.

## 🗄️ Prisma

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### Migraciones por motor
- **PostgreSQL:** migración base incluida en `prisma/migrations/20250101000000_init`.
- **MySQL/MariaDB / SQL Server:** ejecuta `prisma migrate dev` con `DATABASE_PROVIDER` configurado para generar migraciones específicas.
- **SQLite (dev/test):** usa `DATABASE_PROVIDER=sqlite` y `DATABASE_URL=file:./dev.db`.

## 🚀 Comandos

```bash
npm run start
npm run start:dev
npm run test
npm run test:e2e
npm run lint
npm run format
npm run prisma
```

## 🔐 Seguridad
- JWT access + refresh tokens (rotación, hash del refresh token)
- Argon2 para hashing de passwords
- Helmet + CORS
- Rate limiting global (Throttler)

## 📊 Observabilidad
- Logging estructurado con `nestjs-pino`
- `requestId` para correlación
- Interceptor de tiempos (`x-response-time`)
- Filtro global de excepciones

## 🧪 Testing
- Unit tests para use-cases (ejemplo en `create-user.usecase.spec.ts`)
- E2E básico para `users` (sqlite local)

## 📄 CI/CD (recomendación 2025)
- Ejecutar `npm ci`, `npm run lint`, `npm run test`, `npm run test:e2e`.
- Aplicar `prisma migrate deploy` en entornos release.
- Build con `npm run build` y ejecutar `node dist/main`.

## 🧰 Recomendaciones 2025
- **Pino vs Winston:** Pino es más rápido y mantiene JSON estructurado por defecto.
- **Testcontainers:** ideal para integración real con DB en CI.
- **Refresh token rotation:** reduce riesgo si un token es comprometido.
- **Config validation (zod):** feedback rápido al levantar servicio.
- **Calidad:** usar `commitlint` + `husky` para estandarizar commits.
