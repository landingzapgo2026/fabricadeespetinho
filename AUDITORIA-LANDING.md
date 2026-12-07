# Auditoria — Fábrica de Espetos (antes da landing e do catálogo ampliado)

Data: 06/12/2026
Escopo: inventário do que já existe, diagnóstico e plano de adições **sem remoções**.

## 1. O que já existe (preservado integralmente)

### Rotas / páginas
| Rota | Função |
|---|---|
| `/` | Cardápio digital, portal da equipe e login de cliente |
| `/checkout` | Fechamento do pedido |
| `/order/[id]` | Acompanhamento do pedido |
| `/login` | Login |
| `/pdv` | Caixa / PDV |
| `/setor/acougue` | Fila de cortes do açougue |
| `/setor/producao` | Fila de produção de espetos |
| `/admin` | Dashboard |
| `/admin/orders` | Pedidos |
| `/admin/stock` | Estoque |
| `/admin/delivery` | Entregas e bairros |
| `/admin/finance` | Financeiro |
| `/admin/precificacao` | Precificação / fichas técnicas |
| `/admin/marketing` | Marketing e textos prontos |
| `/admin/fornecedores` + `[id]` | Fornecedores |
| `/admin/notas-entrada` | Notas fiscais de entrada |
| `/admin/users` | Usuários |

### APIs existentes
`auth/login`, `categories`, `clients`, `estoque/alertas`, `fichas-tecnicas`, `fornecedores`, `ia/cadastrar-produto-foto`, `insumos`, `logistics`, `losses`, `marketing`, `neighborhoods`, `notas-entrada`, `notas-entrada/confirmar`, `notas/extrair-imagem`, `notas/importar-xml`, `orders`, `orders/[id]`, `productions`, `products`, `upload`, `health`.

### Banco de dados (Supabase / PostgreSQL)
- Schema Prisma com User, Category, Product, Insumo, FichaTecnica, ItemFichaTecnica, Client, Order e derivados, Neighborhood, StockMovement, NotaFiscalEntrada, Fornecedor, MarketingConfig, entre outros.
- **Diagnóstico:** o banco de produção estava **sem nenhuma tabela**. A migração `20261206041504_init` já existia no repositório, mas nunca tinha sido aplicada no Supabase.
- **Correção aplicada nesta rodada:** `prisma migrate deploy` em modo sessão (porta 5432 do pooler) + `seed` completo.
- Estado após a correção: 10 categorias, 63 produtos, 4 usuários, 8 bairros, 20 insumos, 5 fichas técnicas, 3 fornecedores, 5 configurações de marketing.

### Funcionalidades preservadas
- Carrinho lateral, quantidades, subtotal, taxa de entrega e checkout.
- Preço exclusivo para cliente cadastrado + economia exibida.
- Upsell do Pão de Alho Premium.
- Portal da equipe (Açougue, Produção, PDV, Administrativo).
- Login/cadastro de cliente na home.
- Todo o admin, PDV, setores, estoque, notas, fornecedores e marketing.

## 2. Problemas encontrados

1. **Banco vazio em produção** → home caindo no fallback com `products: []`.
2. **Nenhuma imagem no site** → `public/` só tinha `favicon.svg` e `placeholder-food.svg`; cards mostravam apenas a inicial do produto.
3. **Home sem landing page** → abria direto no bloco de acesso da equipe, sem hero, sem vitrine de cortes, sem prova social, sem rodapé de contato.
4. **Botões de categoria sem função** → não filtravam o catálogo.
5. **Catálogo incompleto para o mercado nacional**:
   - Bovinos: 9 cortes (faltavam maminha, fraldinha, filé mignon, chorizo, ancho, cupim, ossobuco, rabada, miúdos etc.).
   - Suínos: 6 cortes (faltavam copa lombo, paleta, joelho, pé, orelha, rabo, leitão, defumados, calabresa, paio, torresmo etc.).
   - Espetinhos: 8 (faltavam picanha, kafta, costela, cupim, porco, camarão, legumes, queijo com orégano, tulipa, frango com catupiry etc.).
6. **Sem descrição nos produtos** → cards vazios de informação.

## 3. Plano de execução (somente adicionar)

| Ação | Tipo |
|---|---|
| `prisma/seed-catalogo.ts` — novas categorias e ~80 cortes/espetinhos com descrição, preço e imagem | arquivo novo |
| Fotos livres em `public/landing/` (Openverse/Wikimedia, com `CREDITOS.txt`) | arquivos novos |
| `src/components/landing/sections.tsx` — hero, vitrine de cortes, como funciona, depoimentos, rodapé, WhatsApp | arquivo novo |
| Reorganização visual da home: landing acima do cardápio, portal da equipe e login de cliente preservados em seções próprias | adição/reordenação |
| Filtro real por categoria + cards com foto e descrição | melhoria aditiva |
| `npm run auditoria` (backup + histórico + commit) | obrigatório |

## 4. O que NÃO será alterado

- Nenhuma rota removida.
- Nenhum produto, categoria, pedido, usuário ou configuração apagada.
- Nenhum campo do banco removido.
- Carrinho, checkout, PDV, admin e setores intactos.
- Credenciais e variáveis de ambiente intactas.

## 5. Riscos e mitigação

- **Seed concorrente:** todos os registros usam `upsert` por `code`/`slug`, então rodar de novo não duplica nem apaga.
- **Imagens externas:** todas baixadas para `public/landing/` (sem dependência de hotlink).
- **Build:** validação com `npm run build` antes do deploy.
