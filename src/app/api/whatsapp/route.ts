import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://fabricadeespetinho.vercel.app'
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'fabrica-espetos'

/** GET — verificação do webhook da Meta (Cloud API). */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams
  if (p.get('hub.mode') === 'subscribe' && p.get('hub.verify_token') === VERIFY_TOKEN) {
    return new NextResponse(p.get('hub.challenge') || 'ok', { status: 200 })
  }
  return NextResponse.json({
    ok: true,
    servico: 'Atendimento IA — Fábrica de Espetos',
    instrucao: 'POST { "message": "...", "from": "..." } para testar.',
  })
}

/** POST — recebe a mensagem (Meta Cloud API ou JSON simples) e responde. */
export async function POST(req: NextRequest) {
  let body: any = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 })
  }

  const value = body?.entry?.[0]?.changes?.[0]?.value
  const metaMsg = value?.messages?.[0]
  const texto: string = (metaMsg?.text?.body || body?.message || body?.text || '').trim()
  const de: string = metaMsg?.from || body?.from || ''
  const phoneNumberId: string = value?.metadata?.phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID || ''

  if (!texto) return NextResponse.json({ ok: true, ignorado: true })

  const produtos = await prisma.product
    .findMany({
      where: { active: true },
      include: { category: true },
      orderBy: { name: 'asc' },
      take: 250,
    })
    .catch(() => [])

  const catalogo = produtos
    .map(
      (p) =>
        `- ${p.name} | ${formatCurrency(p.price)}/${p.unit === 'KG' ? 'kg' : p.unit === 'PCT' ? 'pct' : 'un'} | ${
          p.category?.name || (p.type === 'ESPETO' ? 'Espetinho' : 'Açougue')
        } | estoque: ${p.stock}`
    )
    .join('\n')

  const sistema = [
    'Você é o atendente virtual da Fábrica de Espetos, açougue e fábrica de espetinhos em Pentecoste - CE.',
    'Responda em português do Brasil, cordial e direto (máximo 6 linhas).',
    'Venda carnes bovinas, suínas, aves, ovinos/caprinos, pescados e espetinhos CRUS para assar em casa.',
    'Use SEMPRE os preços e o estoque do catálogo abaixo. Nunca invente produto ou preço.',
    'Se o cliente quiser fechar pedido, envie o link do cardápio. Se pedir humano, reclamar ou fugir do escopo, encaminhe para a equipe.',
    'Não peça dados sensíveis. Trate apenas o necessário para o pedido.',
  ].join(' ')

  const pergunta = `Catálogo atual:\n${catalogo || '(catálogo indisponível)'}\n\nMensagem do cliente: ${texto}`

  let resposta = ''

  const openai = process.env.OPENAI_API_KEY
  const gemini = process.env.GEMINI_API_KEY

  try {
    if (openai) {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openai}` },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0.3,
          max_tokens: 400,
          messages: [
            { role: 'system', content: sistema },
            { role: 'user', content: pergunta },
          ],
        }),
      })
      const j = await r.json()
      resposta = j?.choices?.[0]?.message?.content?.trim() || ''
    } else if (gemini) {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${
          process.env.GEMINI_MODEL || 'gemini-2.0-flash'
        }:generateContent?key=${gemini}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sistema }] },
            contents: [{ role: 'user', parts: [{ text: pergunta }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 400 },
          }),
        }
      )
      const j = await r.json()
      resposta = j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('')?.trim() || ''
    }
  } catch {
    resposta = ''
  }

  if (!resposta) resposta = respostaLocal(texto, produtos)

  // Envia de volta pela Cloud API quando as credenciais existem.
  const token = process.env.WHATSAPP_TOKEN
  if (token && phoneNumberId && de) {
    await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: de,
        type: 'text',
        text: { body: resposta },
      }),
    }).catch(() => null)
  }

  return NextResponse.json({ ok: true, reply: resposta })
}

/** Fallback sem IA: busca no catálogo e devolve as melhores opções. */
function respostaLocal(texto: string, produtos: any[]) {
  const termo = texto.toLowerCase()
  const achados = produtos
    .filter((p) => p.name.toLowerCase().includes(termo) || (p.description || '').toLowerCase().includes(termo))
    .slice(0, 5)

  if (achados.length) {
    const lista = achados
      .map((p) => `• ${p.name} — ${formatCurrency(p.price)}${p.unit === 'KG' ? '/kg' : '/un'}`)
      .join('\n')
    return `Encontrei estas opções:\n${lista}\n\nPeça no site: ${SITE}/#cardapio`
  }

  return [
    'Olá! Aqui é o atendimento da Fábrica de Espetos 🥩🔥',
    'Temos cortes bovinos e suínos, aves, ovinos/caprinos, pescados e espetinhos crus para assar em casa.',
    `Veja o cardápio completo: ${SITE}/#cardapio`,
    'Se preferir, diga o que procura (ex.: picanha, costela, kafta) que eu já passo o preço.',
  ].join('\n')
}
