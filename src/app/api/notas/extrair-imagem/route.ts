import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { imageBase64 } = body

    if (!imageBase64) {
      return NextResponse.json({ message: 'Imagem não fornecida' }, { status: 400 })
    }

    // Tentar IA primeiro (OpenAI ou Gemini)
    const openaiKey = process.env.OPENAI_API_KEY
    const geminiKey = process.env.GEMINI_API_KEY

    if (openaiKey) {
      try {
        const respostaIA = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: `Extraia os dados desta nota fiscal em JSON estruturado. Retorne APENAS o JSON, sem markdown. Campos: fornecedorNome, fornecedorCnpj, numeroNota, dataEmissao, valorTotal, itens: [{ descricao, codigoBarras, quantidade, unidade (KG/UN), valorUnitario, valorTotal, dataValidade }].`,
                  },
                  { type: 'image_url', image_url: { url: imageBase64 } },
                ],
              },
            ],
            max_tokens: 2000,
          }),
        })

        if (respostaIA.ok) {
          const dataIA = await respostaIA.json()
          const conteudo = dataIA.choices[0].message.content
          const jsonExtraido = JSON.parse(conteudo.replace(/```json|```/g, '').trim())
          return NextResponse.json(jsonExtraido)
        }
      } catch (err) {
        console.error('Erro OpenAI:', err)
      }
    }

    if (geminiKey) {
      try {
        const respostaGemini = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Extraia os dados desta nota fiscal em JSON estruturado. Retorne APENAS o JSON, sem markdown. Campos: fornecedorNome, fornecedorCnpj, numeroNota, dataEmissao, valorTotal, itens: [{ descricao, codigoBarras, quantidade, unidade (KG/UN), valorUnitario, valorTotal, dataValidade }].`,
                    },
                    {
                      inlineData: {
                        mimeType: 'image/jpeg',
                        data: imageBase64.split(',')[1] || imageBase64,
                      },
                    },
                  ],
                },
              ],
            }),
          },
        )

        if (respostaGemini.ok) {
          const dataGemini = await respostaGemini.json()
          const texto = dataGemini.candidates[0].content.parts[0].text
          const jsonExtraido = JSON.parse(texto.replace(/```json|```/g, '').trim())
          return NextResponse.json(jsonExtraido)
        }
      } catch (err) {
        console.error('Erro Gemini:', err)
      }
    }

    // Fallback: retornar estrutura vazia para preenchimento manual
    return NextResponse.json({
      fornecedorNome: '',
      fornecedorCnpj: '',
      numeroNota: '',
      dataEmissao: new Date().toISOString(),
      valorTotal: 0,
      itens: [],
      aviso: 'Leitura automática não disponível. Configure OPENAI_API_KEY ou GEMINI_API_KEY, ou preencha manualmente.',
    })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao extrair imagem' }, { status: 500 })
  }
}