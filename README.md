# OneAtlas — AI Model Discovery & Intelligence Platform## 🚀 Live Demo

[Visit OneAtlas Website](https://oneatlas-rouge-one.vercel.app/)

## 📸 Website Preview

### Dashboard

![Dashboard](screenshots/homepage.png)

### Explore AI Models

![Explore Models](screenshots/models.png)

### Model Details

![Model Details](screenshots/model-details.png)

### Model Comparison

![Model Comparison](screenshots/compare.png)

### Rankings and Benchmarks

![Rankings](screenshots/rankings.png)

### AI Labs

![AI Labs](screenshots/labs.png)

### Providers

![Providers](screenshots/providers.png)

## 🚀 Live Demo

🌐 [Visit OneAtlas](https://oneatlas-rouge-one.vercel.app/)

## 📸 Website Preview

Screenshots of the OneAtlas platform.

OneAtlas is a full-stack AI model discovery platform that helps developers,
AI engineers and researchers explore, compare and evaluate AI models
across multiple providers.

Built as a Full Stack Engineer internship assignment.

## Features

### Model Discovery
- Search AI models by name
- Filter by company, provider, capability and model type
- Sort by pricing, context window and release date
- Grid and list views
- Paginated model listings

### Model Details
- Model specifications and descriptions
- Input and output token pricing
- Context window and maximum output tokens
- Supported modalities and capabilities
- Available providers and benchmark results

### Model Comparison
- Compare two to four AI models side by side
- Compare pricing and context windows
- Compare capabilities and benchmark performance

### Rankings and Benchmarks
- Benchmark-based leaderboards
- Comparative performance scores
- Interactive benchmark selection

### AI Labs and Providers
- Browse AI companies and research laboratories
- Explore AI model providers
- Discover supported models

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack application framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Responsive styling |
| Node.js | Backend runtime |
| Next.js Route Handlers | REST APIs |
| PostgreSQL | Relational database |
| Prisma 7 | Database ORM |
| Neon | Cloud PostgreSQL hosting |
| Lucide React | Interface icons |

## System Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[Next.js React Frontend]
    B --> C[Next.js API Routes]
    C --> D[Prisma ORM]
    D --> E[(Neon PostgreSQL)]
```

The frontend communicates with backend APIs to retrieve model
information, pricing, providers and benchmark results.

Prisma manages database queries and relationships.
Neon provides cloud-hosted PostgreSQL storage.

## Demo Dataset

| Entity | Records |
|---|---:|
| AI Models | 30 |
| AI Labs | 8 |
| Providers | 9 |
| Capabilities | 6 |
| Modalities | 4 |
| Benchmarks | 4 |
| Model-Provider Relationships | 58 |
| Benchmark Results | 112 |

The application uses an illustrative seeded dataset.
Model specifications, release dates, pricing and benchmark scores
are provided for demonstration purposes and should not be treated
as verified real-world information.

## Database Design

The database consists of ten application tables.

| Table | Purpose |
|---|---|
| labs | AI companies and research organizations |
| providers | Model hosting providers |
| models | AI model specifications |
| capabilities | Supported model features |
| modalities | Supported input and output formats |
| benchmarks | Benchmark definitions |
| model_providers | Provider availability and pricing |
| model_capabilities | Model capability relationships |
| model_modalities | Input and output relationships |
| model_benchmarks | Model evaluation results |

The schema uses relational constraints, foreign keys,
junction tables and indexes to maintain data consistency.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/models | Retrieve and filter models |
| GET | /api/models/[slug] | Retrieve model details |
| GET | /api/labs | Retrieve AI laboratories |
| GET | /api/providers | Retrieve model providers |
| GET | /api/benchmarks | Retrieve benchmarks |
| GET | /api/rankings | Retrieve model rankings |
| GET | /api/compare | Compare multiple models |
| GET | /api/filters | Retrieve filtering options |

### Example API Requests

Search models:

```http
GET /api/models?q=claude
```

Retrieve model details:

```http
GET /api/models/gpt-4o
```

Compare models:

```http
GET /api/compare?models=gpt-4o,claude-3-5-sonnet
```

Retrieve rankings:

```http
GET /api/rankings?benchmark=mmlu&limit=10
```

## Project Structure

```text
oneatlas/
├── app/
│   ├── api/
│   ├── compare/
│   ├── labs/
│   ├── models/
│   ├── providers/
│   ├── rankings/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── public/
├── prisma7.config.ts
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24
- npm
- PostgreSQL database or Neon account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/wasimahmedchoudhury/oneatlas.git
cd oneatlas
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
```

Replace the placeholder with your own database connection string.
Check `prisma7.config.ts` for any additional required environment
variables.

Never commit database credentials.

### 4. Generate Prisma Client

```bash
npx prisma7 generate
```

### 5. Apply database migrations

```bash
npx prisma7 migrate deploy
```

### 6. Seed a dedicated demo database

```bash
npx prisma7 db seed
```

### 7. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Code Quality

Run ESLint:

```bash
npm run lint
```

Check TypeScript:

```bash
npx tsc --noEmit
```

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## Technical Decisions

- Next.js App Router provides frontend pages and backend APIs
  within a single application.
- PostgreSQL supports relationships between models, providers
  and benchmark results.
- Prisma provides type-safe database access.
- Provider-specific pricing allows a model to have different
  prices across providers.
- Reusable React components maintain interface consistency.
- Server-side filtering and pagination support model discovery.

## Future Improvements

- Automated model data ingestion
- Verified real-time pricing information
- Interactive benchmark visualizations
- User bookmarks and saved comparisons
- API rate limiting
- Automated integration testing

## Development Disclosure

AI-assisted development tools were used during implementation,
debugging and documentation in accordance with the assignment
guidelines.

## Author

**Wasim Ahmed Choudhury**

Full Stack Engineer Internship Assignment

GitHub: https://github.com/wasimahmedchoudhury