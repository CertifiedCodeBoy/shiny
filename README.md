# SHINY

SHINY is a contemporary jewellery and accessories store based in Algeria. The
storefront showcases rings, necklaces, bracelets and earrings with delivery
across all 58 wilayas, while a protected admin dashboard manages products,
collections, orders, inventory and store settings.

## Features

- Localised storefront in English, Arabic and French
- Home, catalog, collection and product pages with search and cart
- Guest checkout with wilaya/commune delivery selection
- Order confirmation and tracking by token
- Admin dashboard for products, collections, orders, inventory and settings
- Per-wilaya delivery amounts, configurable from the admin settings page
- Prisma ORM with a local SQLite database for development
- Next.js App Router, Tailwind CSS and shadcn/ui components

## Tech stack

- [Next.js](https://nextjs.org/) 15 (App Router)
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) and Radix UI
- [Prisma](https://www.prisma.io/) with SQLite
- `jose` + `bcryptjs` for authentication

## Prerequisites

- Node.js >= 22
- npm

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.example .env

# 3. Generate the Prisma client and set up the database
npm run prisma:generate
npm run prisma:migrate

# 4. Seed demo products, the admin user and sample orders
npm run prisma:seed

# 5. Start the development server
npm run dev
```

The app runs at [http://localhost:6006](http://localhost:6006). The root URL
redirects to the localised storefront.

The seed script also creates four demo orders so the admin workflow can be
tested immediately:

| Reference               | Status    |
| ----------------------- | --------- |
| `SHINY-DEMO-PENDING`    | pending   |
| `SHINY-DEMO-CONFIRMED`  | confirmed |
| `SHINY-DEMO-DELIVERED`  | delivered |
| `SHINY-DEMO-CANCELLED`  | cancelled |

## Environment variables

Copy `.env.example` to `.env` and fill in the values:

| Variable         | Description                                             |
| ---------------- | ------------------------------------------------------- |
| `DATABASE_URL`   | Database connection string (`file:./dev.db` by default) |
| `AUTH_SECRET`    | Long random string used to sign session tokens          |
| `ADMIN_EMAIL`    | Email for the seeded administrator account              |
| `ADMIN_PASSWORD` | Password for the seeded administrator account           |

Never commit your `.env` file. Only `.env.example` belongs in version control.

## Scripts

| Command                    | Description                                    |
| -------------------------- | ---------------------------------------------- |
| `npm run dev`              | Start the development server on port 6006      |
| `npm run build`            | Create a production build                      |
| `npm run serve`            | Start the production server                    |
| `npm run lint`             | Run ESLint with autofix                        |
| `npm run lint:check`       | Run ESLint without fixing                      |
| `npm run typecheck`        | Type-check the project                         |
| `npm run pretty`           | Format the project with Prettier               |
| `npm run prisma:generate`  | Generate the Prisma client                     |
| `npm run prisma:migrate`   | Create/apply database migrations               |
| `npm run prisma:seed`      | Seed the database                              |
| `npm run prisma:studio`    | Open Prisma Studio                             |
| `npm run appinfo`          | Regenerate `data/app-info.ts` from package.json |

## Project structure

```
app/            Next.js routes (storefront, admin, API, metadata)
components/     Shared, landing and store UI components
data/           Site configuration, localisation copy and store data
lib/            Authentication, i18n, Prisma and store helpers
prisma/         Schema, migrations and seed script
public/         Static assets, images and favicons
scripts/        Build and screenshot utilities
css/            Global styles
```

## Deployment

The local setup uses SQLite because it needs no external services. For
serverless or multi-instance deployments, switch the Prisma datasource provider
to `postgresql` in `prisma/schema.prisma`, set `DATABASE_URL` to your production
database, run the migrations and configure the environment variables on your
hosting provider.

## License

Released under the MIT License. See [LICENSE](./LICENSE) for the project and
third-party notices.
# shiny
