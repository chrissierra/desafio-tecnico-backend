# GitHub Metrics API

Microservicio NestJS con **arquitectura hexagonal** que consume la API pública de GitHub para exponer perfiles resumidos y métricas agregadas de usuarios.

## Arquitectura

```
src/github/
├── domain/           # Entidades y Value Objects (sin dependencias externas)
├── application/
│   ├── ports/        # Interfaces (GithubPort, CachePort)
│   ├── use-cases/    # Lógica de negocio (GetProfile, ComputeMetrics)
│   ├── services/     # Lógica pura de cálculo (MetricsCalculatorService)
│   └── exceptions/   # Excepciones de dominio
└── infrastructure/
    ├── di/           # Tokens y providers de inyección de dependencias
    └── adapters/
        ├── in/http/  # Controllers, DTOs, Mappers
        └── out/      # GitHub HTTP adapter, Cache en memoria
```

## Requisitos

- Node.js >= 18
- npm >= 9

## Setup

```bash
# 1. Clonar e instalar
git clone <repo-url>
cd github-metrics-api
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env si se desea agregar GITHUB_TOKEN

# 3. Iniciar en desarrollo
npm run start:dev
```

## Variables de entorno

| Variable            | Descripción                              | Default                    |
|---------------------|------------------------------------------|----------------------------|
| `PORT`              | Puerto del servidor                      | `3000`                     |
| `GITHUB_API_URL`    | URL base de la API de GitHub             | `https://api.github.com`   |
| `GITHUB_TOKEN`      | Token personal de GitHub (opcional)      | _(vacío)_                  |
| `USER_AGENT`        | User-Agent para peticiones a GitHub      | `github-metrics-api`       |
| `CACHE_TTL_SECONDS` | Tiempo de vida del caché en segundos     | `300`                      |

> **Nota:** Sin `GITHUB_TOKEN`, GitHub limita a 60 peticiones/hora. Con token, sube a 5.000/hora.

## Endpoints

### `GET /health`
```bash
curl http://localhost:3000/health
```
```json
{ "status": "ok", "timestamp": "2025-04-16T..." }
```

### `GET /profiles/:username`
```bash
curl http://localhost:3000/profiles/octocat
```
```json
{
  "username": "octocat",
  "name": "The Octocat",
  "avatarUrl": "https://avatars.githubusercontent.com/u/583231?v=4",
  "bio": null,
  "publicRepos": 8,
  "followers": 100,
  "profileUrl": "https://github.com/octocat"
}
```

### `GET /metrics/:username`
```bash
curl http://localhost:3000/metrics/octocat
```
```json
{
  "username": "octocat",
  "metrics": {
    "totalStars": 1340,
    "followersToReposRatio": 21.5,
    "lastPushDaysAgo": 12
  }
}
```

## Manejo de errores

| Código | Escenario                        |
|--------|----------------------------------|
| `400`  | Username inválido                |
| `404`  | Usuario no existe en GitHub      |
| `429`  | Rate limit de GitHub excedido    |
| `503`  | API de GitHub no disponible      |

## Tests

```bash
# Unit tests
npm test

# E2E tests (requiere conexión a GitHub)
npm run test:e2e

# Coverage
npm run test:cov
```

## Docker

```bash
# Build & run
docker compose up --build

# O directamente
docker build -t github-metrics-api .
docker run -p 3000:3000 --env-file .env github-metrics-api
```

## Swagger

Disponible en [http://localhost:3000/api](http://localhost:3000/api) al iniciar la aplicación.

## Decisiones de diseño

- **Arquitectura hexagonal:** El dominio no conoce NestJS ni axios. Los casos de uso dependen de puertos (interfaces), implementados por adaptadores concretos inyectados vía tokens (`Symbol`).
- **Cache en memoria con TTL:** Cada entrada expira a los 5 minutos (configurable). Evita llamadas repetidas a GitHub.
- **Paginación de repos:** El adapter recorre todas las páginas (100 por página) para calcular estrellas con precisión.
- **`Promise.all`:** Profile y repos se consultan en paralelo en `ComputeMetrics` para reducir latencia.
- **`MetricsCalculatorService`:** Clase estática con lógica pura, fácil de testear sin mocks.
- **Logs de observabilidad:** Cada caso de uso registra inicio, fin y duración. El interceptor HTTP añade logs de request.
