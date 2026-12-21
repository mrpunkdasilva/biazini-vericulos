# 4P (Engenharia de Software) — Biazini Veículos

> **Documento:** Spec de Produto Digital · **Projeto:** Vitrine & Estoque Biazini Veículos
> **Cliente:** Biazini Comércio de Veículos, Motos e Caminhões Limitada (CNPJ `44.539.985/0001-01`) — Rua Dr. Hamilton Prado, 801, Centro/Vila Irma, Franco da Rocha - SP
> **Canal principal:** WhatsApp `(11) 94189-5523` · Fixo `(11) 4819-7611`
> **Insumo:** `00-dossie.md` (dossiê de curadoria) · **Status:** rascunho para validação na call de diagnóstico

Framework dos 4P de Engenharia de Software (Pressman): **Produto · Processo · Pessoas · Projeto**.

---

## P1 — PRODUTO (o que vamos construir)

### 1.1 Visão do produto

> "O comprador de Franco da Rocha e região encontra os veículos da Biazini no Google, filtra por preço ou modelo no celular e envia o interesse pré-qualificado direto no WhatsApp da loja — sem cair em portais cheios de concorrentes."

### 1.2 Objetivos de negócio (o que o software precisa entregar)

| # | Objetivo | Indicador |
|---|---|---|
| G1 | Capturar demanda orgânica e direta pela marca no Google sem dividir tela com concorrentes | Cliques no botão "Tenho interesse / Simular no WhatsApp" por mês |
| G2 | Reduzir o tempo de atendimento repetitivo no WhatsApp (envio avulso de fotos e ficha) | % de atendimentos iniciados via link de veículo específico do catálogo |
| G3 | Manter o estoque atualizado sem depender de agência ou suporte | Tempo médio para cadastrar ou marcar veículo como "Vendido" (< 2 min no painel) |

### 1.3 Usuários do sistema

| Persona | Papel | O que precisa |
|---|---|---|
| **Comprador local** | Principal | Ver fotos reais, ano, km, câmbio, preço e chamar no WhatsApp com o carro já identificado |
| **Dono / Vendedor da Biazini** | Operador | Cadastrar veículo novo pelo celular/PC, editar preço, marcar como "Vendido" e receber leads organizados no WhatsApp |

### 1.4 Escopo do MVP

**Incluído (MVP):**
1. **Página inicial institucional + destaques:** Apresentação da Biazini Veículos, nota/prova social (avaliações Google), endereço com mapa, horário de funcionamento e busca rápida.
2. **Catálogo de estoque filtrável:** Filtro por marca, faixa de preço, ano, câmbio e busca por texto.
3. **Página do veículo:** Galeria de fotos, ficha técnica enxuta (ano, km, motor, câmbio, combustível, cor, opcionais), badge de destaque/novidade e botão de WhatsApp com mensagem pré-preenchida.
4. **Pré-qualificação opcional de financiamento/troca:** Mini-formulário (nome, telefone, tem entrada?, tem usado na troca?) que monta a mensagem pronta para o WhatsApp sem travar quem quer só conversar.
5. **Painel administrativo enxuto (`/admin`):** Login simples (e-mail/senha), CRUD de veículos, upload de fotos otimizadas, botão rápido "Marcar como Vendido / Pausar" e ordenação por destaque.
6. **SEO local + Google Business:** Metatags, schema `AutoDealer` / `Vehicle`, `sitemap.xml` e revisão da ficha do Google Meu Negócio apontando para o novo domínio.

**Fora do escopo (fases seguintes):**
- Integração bidirecional automática com Webmotors / Mobiauto / NaPista (Fase 2, após validar volume).
- Simulador bancário integrado via API de financeiras (BV, Santander, Itaú).
- CRM interno completo de funil de vendas ou assinatura digital de contratos.
- Chat ao vivo no site (tudo converge para o WhatsApp oficial da loja).

### 1.5 Histórias de usuário (priorizadas)

| ID | Prioridade | Como | Quero | Para que |
|---|---|---|---|---|
| US-01 | **Must** | Comprador | Filtrar o estoque por faixa de preço e modelo no celular | Encontrar rápido carros que cabem no meu bolso |
| US-02 | **Must** | Comprador | Ver fotos, km, ano e preço de um carro e clicar em "Chamar no WhatsApp" | Falar com a loja já com o carro identificado, sem precisar printar tela |
| US-03 | **Must** | Operador (Biazini) | Cadastrar um veículo com fotos e ficha básica pelo celular em menos de 2 minutos | Publicar o estoque sem depender de terceiros |
| US-04 | **Must** | Operador (Biazini) | Marcar um veículo como "Vendido" ou "Inativo" com 1 clique | Evitar que clientes continuem chamando por carro que já saiu |
| US-05 | Should | Comprador | Informar no formulário se tenho carro na troca ou valor de entrada | Receber uma resposta mais objetiva do vendedor no WhatsApp |
| US-06 | Could | Operador (Biazini) | Copiar o link direto de um carro ou do catálogo filtrado | Enviar rapidamente para clientes que perguntam no WhatsApp ou Instagram |

**Critérios de aceitação do fluxo principal:**
- Ao clicar em "Chamar no WhatsApp" na página de um veículo, o link abre `wa.me/5511941895523` com texto contendo nome do modelo, ano, preço e URL do anúncio.
- Veículos marcados como `vendido` ou `oculto` deixam de aparecer na listagem pública imediatamente (sem rebuild manual).
- Upload de fotos redimensiona/comprime no envio para manter a página leve em 4G.

**Contrato do sistema (mensagem gerada para o WhatsApp):**

```text
Olá, Biazini Veículos! Vi o {marca} {modelo} {ano} ({preco}) no site e gostaria de mais informações.
Interesse: {Compra à vista | Financiamento | Troca + Financiamento}
Link: https://biaziniveiculos.com.br/estoque/{slug}
```

### 1.6 Arquitetura e stack proposta

| Camada | Escolha | Justificativa |
|---|---|---|
| Front | Next.js (App Router) + TypeScript | SSR/ISR garante SEO local forte para páginas de veículos e carregamento rápido |
| Estilo | Tailwind CSS | Desenvolvimento ágil, responsivo mobile-first e consistente |
| Estado/dados | PostgreSQL (Neon/Supabase) ou MongoDB Atlas + Prisma/Mongoose | Banco gerenciado no plano gratuito/baixo custo para estoque dinâmico |
| Storage de fotos | Cloudinary ou Vercel Blob / Cloudflare R2 | Otimização automática de imagens de veículos (WebP) sem estourar banda |
| Backend | Next.js Route Handlers + Auth simples (JWT/cookie HTTP-only) | Sem servidor separado para manter custo e complexidade baixos |
| Hospedagem | Vercel (Hobby/Pro conforme tráfego) | Deploy contínuo, HTTPS automático e zero manutenção de infra |
| Métricas | Vercel Analytics + eventos simples de clique no WhatsApp | Medir interesse por veículo sem complexidade de BI |

**Alternativa registrada:** Se na call o cliente confirmar que usa um integrador de estoque com XML/API aberto (ex.: AutoCerto/Revenda Mais), a Fase 2 pode adicionar um job de sincronização noturna no lugar do cadastro manual.

### 1.7 Requisitos não funcionais

| ID | Requisito | Meta |
|---|---|---|
| NF-01 | Mobile-first | Layout testado a 360px (maioria do tráfego local vem de celular) |
| NF-02 | Performance | LCP < 2,5s em 4G mesmo com galeria de fotos |
| NF-03 | Disponibilidade | 99,5% (hospedagem gerenciada Vercel) |
| NF-04 | Segurança/privacidade | HTTPS obrigatório, login administrativo protegido, minimização de dados (LGPD — sem armazenar CPF/CNH no site) |
| NF-05 | Acessibilidade | Contraste AA, foco visível, `alt` descritivo nas fotos dos carros |
| NF-06 | SEO local | Título por veículo, schema `AutoDealer`, `sitemap.xml` dinâmico |
| NF-07 | Transparência comercial | Aviso explícito em simulações indicativas ("sujeito à análise de crédito") e conferência de placa/dados sensíveis |

### 1.8 Telas / fluxo

```text
/                  Home (busca rápida, destaques, prova social, endereço/horários)
/estoque           Catálogo completo com filtros (preço, marca, ano, câmbio)
/estoque/[slug]    Detalhe do veículo + galeria + pré-qualificação WhatsApp
/contato           Localização, mapa, horários e canais oficiais
/admin             Painel enxuto (login + lista de veículos + criar/editar/vendido)
```

---

## P2 — PROCESSO (como vamos construir)

### 2.1 Metodologia

Kanban enxuto em entregas semanais com validação assíncrona via link de preview (Vercel) e 1 alinhamento rápido de 15 min por semana no WhatsApp/vídeo.

### 2.2 Fases e entradas/saídas

| Fase | Atividades | Entregável / Definição de pronto |
|---|---|---|
| **F0 — Descoberta** | Call de 30 min, confirmação de estoque inicial, CEP, logo e domínio | Briefing fechado e domínio definido |
| **F1 — UX/UI** | Wireframe da Home, Catálogo, Detalhe do carro e Admin | Protótipo navegável aprovado pelo cliente |
| **F2 — Desenvolvimento MVP** | Catálogo público, filtros, página do carro, link WhatsApp e painel `/admin` | Preview funcional em ambiente de homologação |
| **F3 — Conteúdo** | Cadastro inicial de até 15–20 veículos com fotos e textos revisados | Estoque inicial publicado no preview |
| **F4 — QA** | Testes mobile (360px), Lighthouse, fluxos de cadastro/edição e links WhatsApp | Checklist de qualidade 100% verde |
| **F5 — Go-live** | Apontamento de DNS, atualização do Google Business Profile e SSL ativo | Site no ar em domínio próprio |
| **F6 — Suporte** | 15–30 dias de acompanhamento pós-lançamento + ajustes finos | Handover concluído |

### 2.3 Estratégia de testes

| Tipo | O que cobrir | Ferramenta |
|---|---|---|
| Unitário | Formatação de preço/km, geração da mensagem WhatsApp e filtros | Vitest |
| Integração | API de CRUD de veículos e autenticação do `/admin` | Vitest / testes de rota |
| E2E | Fluxo completo: filtrar carro -> abrir detalhe -> gerar link WhatsApp; login admin -> cadastrar/marcar vendido | Playwright (smoke) |
| Regressão | Responsividade 360px / 1280px e galeria de fotos | Chrome DevTools |
| Performance/SEO | LCP, CLS, contraste e meta tags | Lighthouse |

**Cenários de aceitação mínimos:**
1. Comprador filtra por faixa de preço e abre anúncio válido com link WhatsApp preenchido.
2. Operador faz login no `/admin`, cadastra um carro com 3 fotos e o carro aparece no catálogo público.
3. Operador marca o carro como "Vendido" e ele some do catálogo público sem erro 404 brusco (ou exibe estado de indisponível).

### 2.4 Qualidade e operação

- Lint (`eslint`) e typecheck (`tsc --noEmit`) obrigatórios antes do merge.
- Deploy automático via GitHub + Vercel com ambiente de preview separado de produção.
- Backup automático do banco de dados gerenciado.

### 2.5 Mudanças de escopo

- Qualquer solicitação fora do MVP (ex.: integração automática com Webmotors ou simulador bancário) entra no backlog da Fase 2 com estimativa própria, sem atrasar o go-live do catálogo.

---

## P3 — PESSOAS (quem participa)

### 3.1 Time do projeto

| Papel | Responsabilidade | Dedicação estimada |
|---|---|---|
| **Product Owner (Biazini)** | Validar identidade visual, fornecer logo/fotos iniciais e aprovar preview | 1–2h/semana |
| **Dev full-stack (Opala)** | Arquitetura, front-end, painel `/admin`, banco, SEO e deploy | ~24–32h no projeto |
| **Design UI (Opala)** | Layout limpo focado em fotos de veículos e conversão mobile | ~6–8h no projeto |
| **QA (Opala)** | Testes funcionais, mobile e Lighthouse | ~4h no projeto |

### 3.2 Stakeholders e governança

| Stakeholder | Interesse | Como é informado |
|---|---|---|
| Sócio/Proprietário da Biazini `[a confirmar]` | Receber mais contatos qualificados no WhatsApp sem depender só de portais | Preview semanal + resumo no WhatsApp |
| Equipe de vendas (se houver) | Ter link fácil para mandar aos clientes e painel simples | Treinamento rápido (15 min) no go-live |
| Comprador final | Achar carro confiável com preço e contato rápido | Site público + Google Business |

### 3.3 Comunicação

- Canal único de aprovação: grupo/conversa dedicada no WhatsApp com o decisor + link de preview para comentários visuais.

### 3.4 Capacitação entregue

- Vídeo curto (3–5 min) gravado mostrando como cadastrar, editar preço e marcar carro como vendido pelo celular e pelo computador.

---

## P4 — PROJETO (escopo, prazo, custo, risco)

### 4.1 Estimativa e cronograma

| Semana | Fase | Marcos |
|---|---|---|
| S1 | F0 + F1 | Call de diagnóstico, definição de domínio e aprovação do layout |
| S2 | F2 (Parte 1) | Catálogo público, página do veículo, filtros e link WhatsApp no preview |
| S3 | F2 (Parte 2) + F3 | Painel `/admin`, upload de fotos e carga inicial de veículos |
| S4 | F4 + F5 | QA completo, apontamento de DNS, atualização do Google Meu Negócio e Go-live |

**Estimativa total:** ~34–44 horas totais (4 semanas corridas).
**Buffer:** 15% para coleta de fotos/aprovação do cliente e propagação de DNS.

### 4.2 Riscos

| # | Risco | Prob. | Impacto | Resposta |
|---|---|---|---|---|
| R1 | Cliente demorar para enviar fotos e fichas dos primeiros veículos | Média | Médio | Subir 10–15 veículos iniciais usando dados já públicos nos portais do cliente (mediante autorização na call) para validar rápido |
| R2 | Cliente achar que cadastrar no `/admin` dá trabalho dobrado com os portais | Média | Alto | Deixar o formulário de cadastro ultracurto (campos essenciais em 1 tela) e mostrar o ganho de ter link próprio para WhatsApp/Instagram |
| R3 | Domínio desejado (`biaziniveiculos.com.br`) já estar registrado por terceiros | Baixa/Média | Médio | Verificar disponibilidade no Registro.br antes da proposta e ter 2 alternativas prontas (ex.: `biaziniveiculossp.com.br`) |

### 4.3 Orçamento de infraestrutura (fase 1)

| Item | Custo estimado |
|---|---|
| Domínio `.com.br` (Registro.br) | ~R$ 40/ano (pago pelo cliente no CPF/CNPJ dele) |
| Hospedagem (Vercel Hobby / plano inicial) | R$ 0/mês (ou ~R$ 100/mês se evoluir para Pro comercial) |
| Banco de dados + Storage (Neon/Supabase + Cloudinary free tier) | R$ 0/mês dentro dos limites iniciais de estoque |
| **Total recorrente inicial** | **~R$ 40/ano** (ou ~R$ 0–100/mês conforme escala) |

### 4.4 Critérios de sucesso pós-go-live (30/60/90 dias)

| Prazo | Meta |
|---|---|
| 30 dias | Estoque ativo 100% atualizado no site próprio + Google Business apontando para o domínio + primeiros cliques rastreados para WhatsApp |
| 60 dias | Pelo menos 20–30 atendimentos/mês originados pelo catálogo próprio (a calibrar com volume da loja) |
| 90 dias | Avaliação de ROI e decisão sobre Fase 2 (integração com portais ou manutenção recorrente) |

### 4.5 Fase 2 (backlog já mapeado)

- Sincronização automática de estoque (via XML/API de integrador, caso a loja utilize).
- Página "Venda seu carro / Avaliação na troca" com envio de fotos pelo formulário.
- Acompanhamento mensal de SEO local e manutenção evolutiva.

---

## Decisões pendentes (antes de sair do papel)

1. Confirmar nome do sócio/decisor e disponibilidade do domínio `biaziniveiculos.com.br`.
2. Confirmar se a loja usa algum integrador de estoque ou se sobe anúncios manualmente nos portais.
3. Confirmar CEP oficial (`07801-000` vs `07851-000`) e identidade visual (logo/cores).

## Fontes

- `projects/biazini-veiculos/spec/00-dossie.md` (2026-12-21)
- `docs/opala/decisoes/002-ticket-500-6000.md`
- `.opencode/skills/curadoria-4p-lead/references/4p-software-template.md`
