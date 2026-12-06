import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const GEMINI_API_KEY = process.env.GEMINI_API_KEY

interface ProdutoIA {
  nome: string
  categoria: 'ACOGUE' | 'ESPETO' | 'ACOMPANHAMENTO' | 'KIT'
  descricao: string
  unidade: 'KG' | 'UN' | 'PCT'
  precoSugerido: number
  insumosSugeridos: Array<{ nome: string; quantidade: number; unidade: string }>
}

function analisarComOpenAI(imageBase64: string): Promise<ProdutoIA> {
  return new Promise((resolve, reject) => {
    if (!OPENAI_API_KEY) {
      reject(new Error('OPENAI_API_KEY não configurada'))
      return
    }

    fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analise esta imagem de um produto alimentício (carne, espeto, pão de alho, bandeja, etc.) e retorne APENAS um JSON válido com os seguintes campos:
                - nome: nome comercial atraente para cardápio (ex: "Pão de Alho Premium com Bacon")
                - categoria: uma de "ACOGUE", "ESPETO", "ACOMPANHAMENTO", "KIT"
                - descricao: descrição persuasiva focada em sabor, praticidade (brasa/AirFryer) e qualidade artesanal
                - unidade: "KG" se vendido por quilo, "UN" se unidade, "PCT" se pacote
                - precoSugerido: preço sugerido em reais (apenas número)
                - insumosSugeridos: lista de insumos base para ficha técnica com nome, quantidade e unidade (KG, UN, PCT)
                
                Retorne apenas o JSON, sem markdown, sem explicações adicionais.`,
              },
              { type: 'image_url', image_url: { url: imageBase64 } },
            ],
          },
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text()
          reject(new Error(`OpenAI API error: ${res.status} ${text}`))
          return
        }
        const data = await res.json()
        const content = data.choices[0].message.content
        try {
          const json = JSON.parse(content.replace(/```json|```/g, '').trim())
          resolve(json as ProdutoIA)
        } catch (parseErr) {
          reject(new Error(`Erro ao fazer parse da resposta da IA: ${parseErr.message}`))
        }
      })
      .catch(reject)
  })
}

function analisarComGemini(imageBase64: string): Promise<ProdutoIA> {
  return new Promise((resolve, reject) => {
    if (!GEMINI_API_KEY) {
      reject(new Error('GEMINI_API_KEY não configurada'))
      return
    }

    const base64Data = imageBase64.split(',')[1] || imageBase64
    const mimeType = imageBase64.startsWith('data:') ? imageBase64.split(';')[0].split(':')[1] : 'image/jpeg'

    fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Analise esta imagem de um produto alimentício (carne, espeto, pão de alho, bandeja, etc.) e retorne APENAS um JSON válido com os seguintes campos:
                - nome: nome comercial atraente para cardápio (ex: "Pão de Alho Premium com Bacon")
                - categoria: uma de "ACOGUE", "ESPETO", "ACOMPANHAMENTO", "KIT"
                - descricao: descrição persuasiva focada em sabor, praticidade (brasa/AirFryer) e qualidade artesanal
                - unidade: "KG" se vendido por quilo, "UN" se unidade, "PCT" se pacote
                - precoSugerido: preço sugerido em reais (apenas número)
                - insumosSugeridos: lista de insumos base para ficha técnica com nome, quantidade e unidade (KG, UN, PCT)
                
                Retorne apenas o JSON, sem markdown, sem explicações adicionais.`,
              },
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        },
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text()
          reject(new Error(`Gemini API error: ${res.status} ${text}`))
          return
        }
        const data = await res.json()
        const content = data.candidates[0].content.parts[0].text
        try {
          const json = JSON.parse(content.replace(/```json|```/g, '').trim())
          resolve(json as ProdutoIA)
        } catch (parseErr) {
          reject(new Error(`Erro ao fazer parse da resposta da IA: ${parseErr.message}`))
        }
      })
      .catch(reject)
  })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { imageBase64 } = body

    if (!imageBase64) {
      return NextResponse.json({ message: 'Imagem não fornecida' }, { status: 400 })
    }

    if (!OPENAI_API_KEY && !GEMINI_API_KEY) {
      return NextResponse.json(
        {
          message: 'Nenhuma chave de API de IA configurada. Defina OPENAI_API_KEY ou GEMINI_API_KEY nas variáveis de ambiente da Vercel.',
        },
        { status: 500 }
      )
    }

    let produto: ProdutoIA

    // Tentar OpenAI primeiro, depois Gemini como fallback
    if (OPENAI_API_KEY) {
      try {
        produto = await analisarComOpenAI(imageBase64)
      } catch (openaiErr) {
        console.error('OpenAI falhou, tentando Gemini:', openaiErr.message)
        if (GEMINI_API_KEY) {
          produto = await analisarComGemini(imageBase64)
        } else {
          throw openaiErr
        }
      }
    } else if (GEMINI_API_KEY) {
      produto = await analisarComGemini(imageBase64)
    } else {
      return NextResponse.json(
        { message: 'Nenhuma chave de API de IA disponível' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      produto,
      fonteIA: OPENAI_API_KEY ? 'openai' : 'gemini',
    })
  } catch (err: any) {
    console.error('Erro na IA:', err)
    return NextResponse.json(
      { message: err.message || 'Erro interno ao analisar imagem com IA' },
      { status: 500 }
    )
  }
}