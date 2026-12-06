# 🔐 Criação de Usuários no Supabase Auth (qrmesa)

Como o acesso MCP direto ao banco não está disponível, execute **UMA** das opções abaixo para criar os 2 usuários iniciais já confirmados:

## Opção A — Via API REST do Supabase (recomendado)

Substitua `<SERVICE_ROLE_KEY>` pela chave service_role do seu projeto Supabase (ela fica em Settings > API > service_role, NÃO a anon key):

```bash
# Usuário 1: admin@qrmesa.com / Ce157404
curl -X POST 'https://bmgrwxjbgtxtqirwzxqj.supabase.co/auth/v1/admin/users' \
  -H "apikey: <SERVICE_ROLE_KEY>" \
  -H "Authorization: Bearer <SERVICE_ROLE_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@qrmesa.com",
    "password": "Ce157404",
    "email_confirm": true,
    "user_metadata": { "role": "admin" }
  }'

# Usuário 2: caixa@qrmesa.com / caixa123
curl -X POST 'https://bmgrwxjbgtxtqirwzxqj.supabase.co/auth/v1/admin/users' \
  -H "apikey: <SERVICE_ROLE_KEY>" \
  -H "Authorization: Bearer <SERVICE_ROLE_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "caixa@qrmesa.com",
    "password": "caixa123",
    "email_confirm": true,
    "user_metadata": { "role": "caixa" }
  }'
```

## Opção B — Via SQL Editor do Supabase (service_role)

Abra o SQL Editor no painel do Supabase, selecione a aba que permite usar a service_role, e execute o script `supabase/rls_auth.sql` que já está no projeto.

Os comandos de criação de usuário estão comentados no final do arquivo SQL (requerem service_role).

## Opção C — Via Painel Web do Supabase

1. Acesse https://app.supabase.com/project/bmgrwxjbgtxtqirwzxqj/auth/users
2. Clique em "Add user"
3. Preencha: Email `admin@qrmesa.com`, Senha `Ce157404`, marque "Auto confirm email"
4. Repita para: Email `caixa@qrmesa.com`, Senha `caixa123`

## Após criar os usuários

Execute o script `supabase/rls_auth.sql` no SQL Editor para aplicar todas as políticas RLS (tabelas: store_settings, menu_items, restaurant_tables, orders, waiter_calls).

Credenciais de teste:
| Usuário | Senha | Perfil |
|---------|-------|--------|
| admin@qrmesa.com | Ce157404 | Admin (acesso total) |
| caixa@qrmesa.com | caixa123 | Caixa/PDV (acesso total autenticado) |
