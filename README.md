# Odoo ERP Hackathon — Phase 1

Inventory-centric ERP system built for national-level hackathon first review round.

## Architecture

```
Odoo/
├── backend/                    # Node.js + Express + Prisma API
│   ├── prisma/
│   │   ├── schema.prisma       # Database models
│   │   └── seed.js             # Test data seeder
│   └── src/
│       ├── config/             # Environment & database
│       ├── modules/
│       │   ├── auth/           # JWT auth + RBAC
│       │   ├── product/        # Product CRUD
│       │   ├── inventory/      # Stock management + reservation
│       │   └── stock/          # Stock ledger queries
│       ├── routes/             # API route aggregator
│       └── shared/
│           ├── middleware/     # Auth, roles, validation, errors
│           └── utils/          # Helpers
└── frontend/                   # React + Vite + Tailwind
    └── src/
        ├── components/         # Sidebar, Navbar
        ├── context/            # Auth context
        ├── layouts/            # Dashboard shell
        ├── pages/              # Login, Products, Inventory, Ledger
        ├── routes/             # React Router
        └── services/           # Axios API client
```

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Node.js, Express, Prisma, PostgreSQL |
| Auth     | JWT, bcrypt                         |
| Frontend | React, Vite, TailwindCSS, Axios     |

## Database Models

- **Role** → Users (RBAC)
- **Product** → Inventory (1:1)
- **Product** → StockLedger (1:N)
- **Inventory**: `freeToUseQty = onHandQty - reservedQty`

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb odoo_erp
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials

npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Backend runs at `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

## Migration Commands

```bash
# Generate Prisma client
npm run db:generate

# Create & apply migration (development)
npm run db:migrate

# Push schema without migration (quick dev)
npm run db:push

# Seed test data
npm run db:seed

# Open Prisma Studio
npm run db:studio
```

## Demo Credentials

| Field    | Value           |
|----------|-----------------|
| Email    | admin@erp.com   |
| Password | admin123        |
| Role     | ADMIN           |

## Seed Data

- Admin user
- Product: **Wooden Table** (₹4999.99 / ₹2500 cost)
- Inventory: onHandQty = **100**, reservedQty = **0**

## API Endpoints

### Auth
| Method | Endpoint                | Auth |
|--------|-------------------------|------|
| POST   | /api/v1/auth/register   | No   |
| POST   | /api/v1/auth/login      | No   |
| GET    | /api/v1/auth/me         | Yes  |

### Products
| Method | Endpoint                | Auth |
|--------|-------------------------|------|
| POST   | /api/v1/products        | Yes  |
| GET    | /api/v1/products        | Yes  |
| GET    | /api/v1/products/:id    | Yes  |
| PUT    | /api/v1/products/:id    | Yes  |
| DELETE | /api/v1/products/:id    | Yes  |

### Inventory
| Method | Endpoint                      | Auth |
|--------|-------------------------------|------|
| POST   | /api/v1/inventory             | Yes  |
| GET    | /api/v1/inventory             | Yes  |
| GET    | /api/v1/inventory/:id         | Yes  |
| PUT    | /api/v1/inventory/:id         | Yes  |
| POST   | /api/v1/inventory/:id/reserve   | Yes  |
| POST   | /api/v1/inventory/:id/release   | Yes  |
| POST   | /api/v1/inventory/:id/increase  | Yes  |
| POST   | /api/v1/inventory/:id/decrease  | Yes  |

### Stock Ledger
| Method | Endpoint                              | Auth |
|--------|---------------------------------------|------|
| GET    | /api/v1/stock-ledger                  | Yes  |
| GET    | /api/v1/stock-ledger/product/:productId | Yes |

## 1 PM Demo Flow

1. **Login** → `admin@erp.com` / `admin123`
2. **Register** a new user (optional)
3. **Products** → Create a product or view "Wooden Table"
4. **Inventory** → View onHandQty = 100
5. **Reserve Stock** → Enter 20, click Reserve
   - Result: reservedQty = 20, freeToUseQty = 80
6. **Stock Ledger** → See RESERVE entry with quantity 20

## Roles

`ADMIN` | `SALES` | `PURCHASE` | `MANUFACTURING` | `INVENTORY_MANAGER` | `BUSINESS_OWNER`

## Stock Movement Types

`PURCHASE_IN` | `SALE_OUT` | `RESERVE` | `UNRESERVE` | `MANUFACTURING_CONSUME` | `MANUFACTURING_PRODUCE`

Ledger entries are created automatically on every inventory change.
