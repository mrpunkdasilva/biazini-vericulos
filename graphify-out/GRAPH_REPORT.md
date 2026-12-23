# Graph Report - biazini-veiculos  (2026-12-23)

## Corpus Check
- 95 files · ~232,514 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 498 nodes · 1172 edges · 21 communities (19 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Admin & Test Infrastructure
- Auth & User API Routes
- A11y, Perf & Vitest Config
- Vehicle Detail & Financing
- Admin Dashboard Actions
- Next.js Login Pages
- Cloudinary & Crypto Upload
- Public Catalog Filtering
- Shared Types & Constants
- Package Dependencies
- TypeScript Configuration
- Ametista UI & BrandBadge
- Seller Leads Queue
- Storybook & Seed Data
- Vehicle Status Control
- BrandBadge Stories
- Project Specs & Docs
- Storybook Preview & CSS
- Next.js Type Declarations
- PostCSS Configuration
- Next.js Agent Rules

## God Nodes (most connected - your core abstractions)
1. `getServerSession()` - 35 edges
2. `AdminDashboard()` - 33 edges
3. `next` - 28 edges
4. `formatPriceBRL()` - 23 edges
5. `SellerDashboard()` - 22 edges
6. `@opalacorp/ametista` - 20 edges
7. `BrandBadge()` - 16 edges
8. `CatalogBrowser()` - 16 edges
9. `compilerOptions` - 16 edges
10. `buildWhatsAppUrl()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `StoredSession` --references--> `UserRole`  [EXTRACTED]
  web/lib/auth.ts → web/lib/types.ts
- `Biazini Veículos README` --documents--> `4P Engenharia de Software`  [EXTRACTED]
  README.md → spec/4p-software.md
- `AdminLoginPage()` --calls--> `getServerSession()`  [EXTRACTED]
  web/app/(admin)/admin/login/page.tsx → web/lib/auth.ts
- `AdminPage()` --calls--> `AdminDashboard()`  [EXTRACTED]
  web/app/(admin)/admin/page.tsx → web/components/admin-dashboard.tsx
- `AdminPage()` --calls--> `listUsers()`  [EXTRACTED]
  web/app/(admin)/admin/page.tsx → web/lib/users.ts

## Import Cycles
- None detected.

## Communities (21 total, 2 thin omitted)

### Community 0 - "Admin & Test Infrastructure"
Cohesion: 0.07
Nodes (63): ref_node_fs, ref_node_os, ref_node_path, @playwright/test, AdminPage(), dynamic, metadata, dynamic (+55 more)

### Community 1 - "Auth & User API Routes"
Cohesion: 0.09
Nodes (53): getClientKey(), POST(), POST(), DELETE(), PATCH(), RouteContext, GET(), POST() (+45 more)

### Community 2 - "A11y, Perf & Vitest Config"
Cohesion: 0.04
Nodes (41): axe-core, @axe-core/playwright, jsdom, lucide-react, ref_node_url, react-dom, storybook, @storybook/addon-a11y (+33 more)

### Community 3 - "Vehicle Detail & Financing"
Cohesion: 0.10
Nodes (32): dynamic, generateMetadata(), PageProps, VehicleFinancingPage(), dynamic, generateMetadata(), PageProps, VehicleDetailPage() (+24 more)

### Community 4 - "Admin Dashboard Actions"
Cohesion: 0.07
Nodes (24): AdminDashboard(), addManualImageUrl(), buildStrongPassword(), generateStrongClientPassword(), handleBatchStatus(), handleStatusChange(), handleSubmitForm(), resetForm() (+16 more)

### Community 5 - "Next.js Login Pages"
Cohesion: 0.09
Nodes (17): next, AdminLoginPage(), metadata, metadata, SellerLoginPage(), metadata, RootLayout(), structuredData (+9 more)

### Community 6 - "Cloudinary & Crypto Upload"
Cohesion: 0.10
Nodes (23): ref_node_crypto, POST(), ALLOWED_IMAGE_MIME_TYPES, buildCloudinarySignature(), CloudinaryConfig, getCloudinaryConfig(), MAX_UPLOAD_SIZE_BYTES, uploadImageToCloudinary() (+15 more)

### Community 7 - "Public Catalog Filtering"
Cohesion: 0.15
Nodes (16): CatalogBrowser(), CATEGORY_FILTERS, extractModelYear(), matchesPriceFilter(), PRICE_FILTERS, SortOption, CatalogViewMode, CATEGORIES (+8 more)

### Community 8 - "Shared Types & Constants"
Cohesion: 0.17
Nodes (16): AdminSection, CATEGORIES, STATUS_LABELS, STATUS_TONES, LEAD_STATUS_LABELS, LEAD_STATUS_TONES, SOURCE_LABELS, UserSession (+8 more)

### Community 9 - "Package Dependencies"
Cohesion: 0.11
Nodes (19): devDependencies, axe-core, @axe-core/playwright, jsdom, @playwright/test, storybook, @storybook/addon-a11y, @storybook/addon-docs (+11 more)

### Community 10 - "TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Ametista UI & BrandBadge"
Cohesion: 0.18
Nodes (8): @opalacorp/ametista, @testing-library/react, BrandBadge(), BrandLogoProps, normalizeBrand(), SIZE_CLASSES, SVG_SIZES, VehicleGallery()

### Community 12 - "Seller Leads Queue"
Cohesion: 0.14
Nodes (8): LeadsQueuePanel(), buildCounterProposalText(), SellerDashboard(), applyDownPercentPreset(), initializeSimulatorForVehicle(), openCalculatorPage(), openNegotiation(), renderSimulatorBlock()

### Community 13 - "Storybook & Seed Data"
Cohesion: 0.16
Nodes (11): @storybook/nextjs-vite, SEED_VEHICLES, meta, SeedCatalog, Story, Compact, meta, MultiPhoto (+3 more)

### Community 14 - "Vehicle Status Control"
Cohesion: 0.21
Nodes (11): renderStatusIcon(), STATUS_META, StatusMeta, VehicleStatusControl(), VehicleStatus, Disponivel, InteractiveControl(), meta (+3 more)

### Community 15 - "BrandBadge Stories"
Cohesion: 0.25
Nodes (7): FallbackBrand, Fiat, Ford, Hyundai, meta, Renault, Story

### Community 16 - "Project Specs & Docs"
Cohesion: 0.40
Nodes (5): 4P Engenharia de Software, Dossiê de Lead (4P), Plano de Conversão, Proposta Comercial, Biazini Veículos README

### Community 17 - "Storybook Preview & CSS"
Cohesion: 0.50
Nodes (3): react, web_app_globals, preview

### Community 18 - "Next.js Type Declarations"
Cohesion: 0.50
Nodes (3): NOTE: This file should not be edited, web_next_types_root_params_d, web_next_types_routes_d

## Knowledge Gaps
- **175 isolated node(s):** `config`, `preview`, `metadata`, `dynamic`, `metadata` (+170 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 219 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Next.js Login Pages` to `Admin & Test Infrastructure`, `Auth & User API Routes`, `A11y, Perf & Vitest Config`, `Vehicle Detail & Financing`, `Cloudinary & Crypto Upload`, `Public Catalog Filtering`, `Shared Types & Constants`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Why does `AdminDashboard()` connect `Admin Dashboard Actions` to `Admin & Test Infrastructure`, `Vehicle Detail & Financing`, `Public Catalog Filtering`, `Shared Types & Constants`, `Ametista UI & BrandBadge`, `Seller Leads Queue`, `Vehicle Status Control`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Package Dependencies` to `A11y, Perf & Vitest Config`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `config`, `preview`, `metadata` to the rest of the system?**
  _175 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin & Test Infrastructure` be split into smaller, more focused modules?**
  _Cohesion score 0.06582278481012659 - nodes in this community are weakly interconnected._
- **Should `Auth & User API Routes` be split into smaller, more focused modules?**
  _Cohesion score 0.08778424114225278 - nodes in this community are weakly interconnected._
- **Should `A11y, Perf & Vitest Config` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._