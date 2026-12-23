# Biazini Veículos — Plataforma Digital & Gestão de Pátio

Projeto digital da **Opala Consultoria** para a **Biazini Comércio de Veículos, Motos e Caminhões Limitada** (`CNPJ 44.539.985/0001-01`, Franco da Rocha - SP), composto por vitrine pública de seminovos, catálogo filtrável com comparador, balcão para vendedores e painel administrativo.

## Estrutura do repositório

| Pasta / Arquivo | Papel |
|---|---|
| `spec/` | Documentação de negócio, curadoria e proposta comercial (`00-dossie.md`, `4p-software.md`, `plano-conversao.md`, `payload-crm.json`, `proposta.md`) |
| `web/` | Aplicação Next.js (`16.4.6`, App Router, TypeScript, Tailwind CSS v4) construída com `@opalacorp/ametista` |

## Rotas principais (`web/`)

| Rota | Acesso | Função |
|---|---|---|
| `/` | Público | Landing page de conversão com prova social, etapas de atendimento, pré-simulação rápida e localização |
| `/estoque` | Público | Catálogo filtrável (marca, categoria, ano, câmbio, combustível, faixa de preço), busca compartilhável na URL e comparador de até 3 veículos |
| `/estoque/[slug]` | Público | Ficha do veículo com galeria multifotos, opcionais, dados técnicos e contato direto no WhatsApp |
| `/estoque/[slug]/financiamento` | Público | Simulador indicativo de financiamento (`12x` a `60x`) |
| `/vendedor` e `/vendedor/login` | Vendedor / Admin | Balcão comercial com cards visuais, calculadora com entrada + usado na troca, controle de reservas por vendedor, cópia de proposta e fila de leads |
| `/admin` e `/admin/login` | Administrador | Inteligência de pátio, CRUD de veículos, upload de fotos no Cloudinary (ou URL `http://`/`https://`), gestão de vendedores (`scrypt` + reset de senha), fila de leads e auditoria |

## Como rodar localmente

Entre na pasta `web/` e execute:

```bash
cd web
npm install
npm run seed
npm run dev
```

O servidor local sobe em `http://localhost:3101`.

### Variáveis de ambiente e seed

O comando `npm run seed` (`scripts/seed.mjs`) preserva chaves já existentes em `web/.env.local` (como `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` e `CLOUDINARY_API_SECRET`) e garante:

- `ADMIN_EMAIL` / `ADMIN_PASSWORD` (conta administrativa padrão em `data/users.json`)
- `SELLER_EMAIL` / `SELLER_PASSWORD` (conta padrão de vendedor em `data/users.json`)
- `AUTH_SECRET` (assinatura HMAC de sessões)
- `data/inventory.json` com 6 veículos de demonstração e fotos locais em `web/public/vehicles/`

Consulte [web/.env.example](web/.env.example) para referência das variáveis esperadas. Nunca versione `.env.local` nem arquivos de `web/data/*.json`.

## Qualidade, segurança e testes

- **UI 100% `@opalacorp/ametista`**: componentes semânticos, acessibilidade e tokens visuais alinhados à identidade da loja.
- **Segurança & LGPD**: sessões com hash `SHA-256` persistidas no servidor, senhas com `scrypt` (`timingSafeEqual`), RBAC por perfil (`403` quando vendedor tenta ações administrativas), rate-limit em login/leads e ausência de coleta de CPF/RG/CNH no site.
- **Scripts de verificação** (dentro de `web/`):

```bash
npm run typecheck
npm test
npm run build
```
