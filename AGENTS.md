# Regras Obrigatórias — Fábrica de Espetos (Pentecoste - CE)

Este arquivo é a fonte de verdade para qualquer agente OpenCode que trabalhar neste projeto.

## Regra de Ouro — Auditoria e Backup Obrigatória

**NUNCA** finalize uma tarefa que crie, edite, mova ou exclua qualquer arquivo ou pasta dentro de `fabrica-de-espetinho` sem antes executar o script de auditoria e backup.

### Procedimento obrigatório a cada alteração:

1. Execute o script:
   ```bash
   npm run auditoria
   ```
   (equivalente a: `node scripts/auditoria-backup.mjs`)

2. Garanta que os seguintes arquivos foram gerados/atualizados:
   - `backups/backup-YYYY-MM-DD_HH-mm-ss.tar.gz`
   - `ultima-auditoria.md` (sobrescrito com a rodada atual)
   - `auditoria.md` (anexado com o histórico cronológico)

3. A descrição no `ultima-auditoria.md` deve conter a descrição exata das mudanças feitas naquela rodada.

4. Só depois de confirmar a geração dos três itens acima, considere a tarefa concluída.

### Por que isso existe

Garantir rastreabilidade completa de todas as alterações no projeto, com backup compactado e histórico cronológico, antes de qualquer entrega final.

## Stack do Projeto

- Next.js 15 (App Router), TypeScript, Tailwind CSS, Shadcn/UI
- Prisma ORM com PostgreSQL (Supabase) para produção; SQLite para desenvolvimento local
- Banco: `prisma/schema.prisma`
- Seed: `prisma/seed.ts`
- Páginas cliente: `/` (cardápio), `/checkout`, `/order/[id]`, `/login`
- Área admin: `/admin` (dashboard, pedidos, estoque, entregas, financeiro, precificação, marketing, fornecedores, notas de entrada)
- PDV: `/pdv`
- API: `/api/orders`, `/api/auth/login`, `/api/upload`, `/api/ia/cadastrar-produto-foto`, `/api/marketing`, `/api/insumos`, `/api/fichas-tecnicas`, `/api/notas-entrada`

### Credenciais padrão

- Usuário admin: `admin` / `admin123` (via seed)

## Deploy na Vercel

### Variáveis de ambiente obrigatórias (Vercel)

Defina todas as seguintes variáveis no painel da Vercel (Settings → Environment Variables):

| Variável | Exemplo | Obrigatório |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://postgres:xxx@db.xxx.supabase.co:5432/postgres` | Sim |
| `DIRECT_URL` | `postgresql://postgres:xxx@db.xxx.supabase.co:5432/postgres?pgbouncer=true` | Sim |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` | Sim |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIs...` | Sim |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIs...` | Sim |
| `OPENAI_API_KEY` | `sk-...` | Uma das duas (IA) |
| `GEMINI_API_KEY` | `AIza...` | Uma das duas (IA) |
| `NEXT_PUBLIC_APP_URL` | `https://seu-projeto.vercel.app` | Sim |

### Comandos de deploy

```bash
# Conectar ao repositório Vercel
vercel login
vercel link

# Adicionar variáveis de ambiente
vercel env add DATABASE_URL
vercel env add DIRECT_URL
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add OPENAI_API_KEY  # ou GEMINI_API_KEY
vercel env add NEXT_PUBLIC_APP_URL

# Fazer deploy em produção
vercel deploy --prod
```

### Banco de dados Supabase

1. Crie um projeto no Supabase (supabase.com)
2. Ative a extensão `pgbouncer` para pooling de conexões
3. Obtenha `DATABASE_URL` e `DIRECT_URL` no painel do Supabase (Settings → Database)
4. Crie um bucket público chamado `produtos` no Supabase Storage para upload de imagens
5. Rode as migrations: `npx prisma migrate deploy` (ou conecte via Vercel)

## Auditoria e Backup com Git

O script `npm run auditoria` agora também:
- Adiciona (`git add -A`) e commita (`git commit`) automaticamente se houver um repositório Git com remote configurado
- Mensagem de commit: `chore(auditoria): backup e auditoria — <data/hora>`
- Se não houver remote ou não houver mudanças, apenas avisa e continua

### Preparar repositório Git (primeira vez)

```bash
git init
git add -A
git commit -m "chore: commit inicial do projeto Fábrica de Espetos"
git remote add origin https://github.com/usuario/fabrica-de-espetos.git
git push -u origin main
```

Após configurar o remote, cada execução de `npm run auditoria` fará commit automático. Basta fazer `git push` para enviar ao GitHub.
