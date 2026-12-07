# PROMPT DE EXECUÇÃO — Fábrica de Espetos no layout do iqrmesa

> **Como usar:** cole este arquivo inteiro no agente, dentro da pasta do projeto.
> Objetivo: aplicar o layout system de `https://iqrmesa.vercel.app/` e **adicionar
> apenas o que falta** — açougue, espetinho **cru**, todas as carnes e espetinhos do
> mercado nacional e atendimento por IA no WhatsApp. **Não excluir nada.**

## 0. Regra de ouro (inegociável)

- NÃO excluir, renomear ou esvaziar rotas, componentes, models, categorias, produtos,
  pedidos, usuários ou configurações existentes.
- NÃO rodar `prisma migrate reset`, `db push --force-reset` nem `deleteMany`.
- Toda mudança é **aditiva**: novo arquivo, novo item de catálogo, novo campo opcional.
- Se precisar mexer em algo existente, apenas **estender** (mais props, mais itens,
  mais links), mantendo o comportamento atual.
- Ao final: `npm run auditoria` (backup + commit) e `git push`.

## 1. Layout system extraído do iqrmesa

### Tokens de cor (Tailwind)

| Token | Valor | Uso |
|---|---|---|
| `brand.red` | `#EA1D2C` | ação primária, botões, preço |
| `brand.redDark` | `#B8121E` | hover da ação primária |
| `brand.amber` | `#D97706` | destaque, subtítulo, ícones |
| `brand.emerald` | `#15803D` | WhatsApp, sucesso |
| `brand.slate` | `#0F172A` | texto forte |
| `client.bg` | `#F8F9FA` | fundo das telas de cliente |
| `client.surface` | `#FFFFFF` | cards |
| `client.border` | `#E5E7EB` | bordas |
| `ops.bg` | `#0F172A` | faixa de perfis e telas operacionais |
| `ops.surface` | `#1E293B` | hover da faixa |
| `ops.border` | `#334155` | borda operacional |

### Tipografia
- `Plus Jakarta Sans` (400/500/600/700/800) em todo o site, via `next/font/google`.
- Título de card: `font-extrabold`, `text-slate-900`.
- Apoio: `text-sm text-slate-500`. Rótulo: `text-xs font-bold uppercase tracking-wider text-slate-400`.

### Forma e profundidade
- Cards: `rounded-2xl` / `rounded-3xl`, borda `client.border`, `shadow-sm` → `shadow-md` no hover.
- Botão primário: `rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25`.
- Ícone de marca: quadrado `h-11 w-11 rounded-2xl bg-gradient-to-br from-brand-red to-brand-amber`.
- Animações prontas: `animate-slide-up`, `animate-fade-in`, `animate-pulse-red`.

### Estrutura de página (ordem exata)
1. **Faixa de perfis** fixa no topo: fundo `ops.bg`, pills horizontais com ícone, scroll lateral.
2. **Header sticky** claro: `bg-client-bg/90 backdrop-blur border-b border-client-border`,
   logo + nome "Açougue & Fábrica de Espetos" + subtítulo âmbar + botão WhatsApp à direita.
3. **Card de boas-vindas** central (`max-w-sm rounded-3xl bg-white p-6 shadow-xl`):
   ícone QR, título, texto, campo "Número da mesa", botão vermelho "Entrar na Mesa"
   e dois atalhos (cardápio / WhatsApp).
4. **Grade de entradas** (`sm:grid-cols-2 lg:grid-cols-3`): card com ícone colorido,
   título, descrição e seta; hover ergue o card.
5. **Rodapé** discreto `text-center text-sm text-slate-400`.

### Perfis da faixa (mapeados para as rotas reais)
`Cardápio → /#cardapio` · `Delivery WhatsApp → wa.me` · `Salão → /pdv` ·
`Cozinha/Churrasqueira → /setor/producao` · `Admin & PDV → /admin` ·
`Açougue → /setor/acougue`.

## 2. O que já existe e deve ser preservado

- **Páginas:** `/`, `/portal`, `/checkout`, `/order/[id]`, `/login`, `/pdv`,
  `/setor/acougue`, `/setor/producao`, `/admin` (+ orders, stock, delivery, finance,
  precificacao, marketing, fornecedores, notas-entrada, users).
- **APIs:** auth, categories, clients, estoque, fichas-tecnicas, fornecedores, ia,
  insumos, logistics, losses, marketing, neighborhoods, notas-entrada, orders,
  productions, products, upload, health.
- **Catálogo:** ~155 produtos (açougue + espetos + kits + acessórios) e 22 categorias.
- **Fluxos:** carrinho, checkout, pedido mínimo, upsell de pão de alho, preço de
  cliente cadastrado, PDV, setores, admin completo.
- **Landing:** hero, vitrine de cortes, como funciona, qualidade, clube do cliente,
  área da equipe, rodapé, WhatsApp flutuante.

## 3. O que falta e deve ser adicionado (somente isto)

### 3.1 Portal `/portal`
- Já criado em `src/app/portal/page.tsx` no layout do iqrmesa; manter e apenas evoluir.
- A home (`/`) continua sendo a landing + cardápio; o portal é a porta de operação.

### 3.2 Catálogo de açougue (carne crua)
Garantir, por `upsert`, sem apagar nada:
- **Bovinos:** acém, paleta, peito, braço, músculo, coxão duro, coxão mole, lagarto,
  alcatra, maminha, fraldinha, filé mignon, picanha, contrafilé, chorizo, ancho,
  T-bone, baby beef, cupim, costela (rio-grande, minga, janela), ponta de agulha,
  ossobuco, rabada, fígado, língua, coração, mocotó, dobradinha, moela, carne moída.
- **Suínos:** lombo, copa lombo, pernil, paleta, bisteca, costelinha, leitão, joelho,
  pé, orelha, rabo, bacon, pancetta, torresmo, calabresa, paio, linguiça artesanal.
- **Aves:** frango inteiro, peito, coxa/sobrecoxa, asa, tulipa, coração, moela, fígado.
- **Ovinos/caprinos:** paleta, pernil, costela, carré, linguiça.
- **Pescados:** filé de tilápia, camarão, sururu (se houver fornecedor local).
- Cada item: `name`, `description`, `code`, `unit` (KG/UN/PCT), `price`,
  `precoClienteCadastrado`, `percentualPerda`, `stock`, `image`, `categoryId`, `active`.

### 3.3 Espetinhos **crus** (para assar em casa)
- Picanha, kafta, costela, cupim, medalhão de filé, coração com bacon.
- Frango: peito, coxa, tulipa, frango com queijo/catupiry, coração.
- Porco: lombo, pernil, costelinha, pancetta, torresmo.
- Queijo coalho (com orégano, com mel), legumes, camarão, misto, carneiro.
- Kits família/churrasco e combos de espetos crus.
- Selo visual no card: **"CRU · pronto para assar"** e tempo médio de preparo.

### 3.4 Atendimento por IA no WhatsApp
- Rota `src/app/api/whatsapp/route.ts` (já criada): `GET` verifica webhook,
  `POST` recebe mensagem e responde.
- Provedor: OpenAI (`OPENAI_API_KEY`) ou Gemini (`GEMINI_API_KEY`); se faltar chave,
  responder com catálogo + link do site (fallback determinístico, sem quebrar).
- Personalidade: atendente da Fábrica de Espetos, pt-BR, cordial, objetivo.
- Deve: consultar preços/estoque no banco, montar pedido, enviar link `/checkout`,
  informar entrega/retirada, horário e formas de pagamento.
- Handoff: se o cliente pedir humano, reclamar ou fugir do escopo, encaminhar para
  o número da equipe.
- LGPD: não pedir dados sensíveis; registrar apenas o necessário para o pedido.

### 3.5 Delivery
- O site de referência já é adaptado para delivery; reaproveitar o fluxo existente.
- Adicionar apenas: seletor entrega/retirada, bairros e taxa (já existem no banco),
  status do pedido e link de acompanhamento em `/order/[id]`.

## 4. Contrato de dados (não quebrar)

- Usar os models existentes `Category`, `Product`, `Order`, `OrderItem`,
  `Neighborhood`, `MarketingConfig`, `User`.
- Novos campos, se indispensáveis, **opcionais** e com `@default`, seguidos de
  `prisma migrate dev --name <descricao>`.
- Todo seed novo é idempotente por `code`/`slug` (`upsert`), nunca `create` cego.

## 5. Regras de implementação

- Next.js 15 App Router, TypeScript, Tailwind, componentes `ui/` existentes.
- Server Components para dados; `'use client'` só onde há estado (carrinho, portal).
- Não criar dependência nova sem necessidade; usar `fetch` para IA.
- Imagens locais em `public/landing/` (já existem 22) e `next/image` quando possível.
- Mobile-first: tudo legível e clicável em 360 px.
- Acessibilidade: `aria-label` em ícones-botão, contraste AA, foco visível.

## 6. Critérios de aceite

- [ ] `/portal` abre no layout do iqrmesa (faixa, header, card de mesa, grade, rodapé).
- [ ] Nenhuma rota, produto ou dado existente foi removido.
- [ ] Açougue lista bovinos, suínos, aves, ovinos/caprinos e pescados.
- [ ] Espetinhos aparecem como **crus**, com selo e tempo de preparo.
- [ ] Busca e filtro por categoria funcionam; cards têm foto e descrição.
- [ ] Preço de cliente cadastrado continua aplicado no carrinho e no checkout.
- [ ] WhatsApp com IA responde preço, estoque e link de pedido; fallback sem chave.
- [ ] `npm run build` passa; `npm run auditoria` gera backup + commit; `git push` OK.
- [ ] Zero erro no console e layout correto em 360 px, 768 px e 1280 px.

## 7. Ordem de execução

1. Ler `AGENTS.md` e `AUDITORIA-LANDING.md`; conferir o estado do banco.
2. Rodar `prisma/seed-catalogo.ts` (idempotente) para completar o catálogo.
3. Ajustar `/portal` e a home apenas no que faltar do layout system.
4. Completar cards (foto, descrição, selo "cru") e filtro de categorias.
5. Implementar/validar `api/whatsapp` e documentar as variáveis de ambiente.
6. `npm run build` → corrigir erros → `npx vercel deploy --prod`.
7. Validar no navegador (360/768/1280), testar carrinho e checkout.
8. `npm run auditoria` + `git push`; encerrar com a skill `shell-close`.

## 8. Proibições

- Excluir páginas, componentes, rotas de API, models ou registros.
- Trocar o layout do cardápio/checkout/PDV/admin por outro.
- Hardcode de preço, telefone ou chave de IA no código.
- Commitar `.env`, credenciais ou `node_modules`.
- Dizer "pronto" sem build, validação visual e auditoria.
