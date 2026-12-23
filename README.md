# Biazini Veículos — Digital Showcase & Inventory Platform

Digital product built by **Opala Consultoria** for **Biazini Comércio de Veículos, Motos e Caminhões Limitada** (`CNPJ 44.539.985/0001-01`, Franco da Rocha, SP — Brazil), featuring a public used-car showcase, filterable catalog with vehicle comparison, a dedicated sales-counter workspace, and an admin backoffice.

## Repository structure

| Path | Description |
|---|---|
| `spec/` | Business curation, 4P software specification, conversion plan, CRM payload, and commercial pitch (`00-dossie.md`, `4p-software.md`, `plano-conversao.md`, `payload-crm.json`, `proposta.md`) |
| `web/` | Next.js (`16.4.6`, App Router, Turbopack, TypeScript, Tailwind CSS v4) web application built with `@opalacorp/ametista` |

## Application routes (`web/`)

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Conversion-focused landing page with social proof, buying steps, quick pre-qualification form, FAQ, and store location |
| `/estoque` | Public | Filterable vehicle catalog (brand, category, year, transmission, fuel, price range), shareable filter URLs, and side-by-side comparison for up to 3 vehicles |
| `/estoque/[slug]` | Public | Vehicle detail page with multi-photo gallery, specs, features checklist, and pre-filled WhatsApp inquiry |
| `/estoque/[slug]/financiamento` | Public | Indicative financing estimator (`12x` to `60x` terms) |
| `/vendedor` and `/vendedor/login` | Seller / Admin | Sales-counter workspace with visual vehicle cards, cash + trade-in financing calculator, reservation tracking per salesperson, proposal copy/sharing, and LGPD-compliant leads queue |
| `/admin` and `/admin/login` | Admin only | Inventory analytics (`KpiGrid`, `BarList`), vehicle CRUD with Cloudinary signed uploads (or `http://`/`https://` image URLs), seller account management (`scrypt` + password reset), leads assignment, and audit trail |

## Running locally

From the `web/` directory:

```bash
cd web
npm install
npm run seed
npm run dev
```

The local server starts at `http://localhost:3101`.

### Environment variables and seed

Running `npm run seed` (`scripts/seed.mjs`) preserves any existing entries in `web/.env.local` (such as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`) and initializes:

- `ADMIN_EMAIL` / `ADMIN_PASSWORD` (default admin account synced to `data/users.json`)
- `SELLER_EMAIL` / `SELLER_PASSWORD` (default seller account synced to `data/users.json`)
- `AUTH_SECRET` (HMAC session signing secret)
- `data/inventory.json` with 6 sample vehicles using local photos in `web/public/vehicles/`

See [web/.env.example](web/.env.example) for the expected environment variables. Never commit `.env.local` or `web/data/*.json`.

## Quality, security, and verification

- **100% `@opalacorp/ametista` UI**: semantic primitives, accessible components, and store-aligned theme tokens.
- **Security & privacy (LGPD)**: server-side `SHA-256` session tracking, `scrypt` password hashing (`timingSafeEqual`), strict role-based access control (`403` for seller requests on admin endpoints), rate limiting on login and lead submissions, and no collection of sensitive personal IDs (CPF/RG/CNH).
- **Verification commands** (inside `web/`):

```bash
npm run typecheck
npm test
npm run build
```
