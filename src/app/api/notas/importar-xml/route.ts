import { NextResponse } from 'next/server'
import { XMLParser } from 'fast-xml-parser'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { xmlContent } = body

    if (!xmlContent) {
      return NextResponse.json({ message: 'Conteúdo XML não fornecido' }, { status: 400 })
    }

    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      tagValueProcessor: (val: string) => val,
    })

    const json = parser.parse(xmlContent)

    // A estrutura da NF-e varia, mas geralmente está em NFe ou nfeProc
    const nfe = json.NFe || json.nfeProc || json
    const infNfe = nfe.infNfe || nfe.InfNfe || {}

    const ide = infNfe.ide || {}
    const emit = infNfe.emit || {}
    const dest = infNfe.dest || {}
    const total = infNfe.total || {}
    const icmsTotal = total.ICMSTotal || {}
    const produtos = infNfe.det || []

    const itens = Array.isArray(produtos) ? produtos : [produtos]

    const itensExtraidos = itens.map((item: any) => {
      const prod = item.prod || item.Prod || {}
      const imposto = item.imposto || item.Imposto || {}
      return {
        descricao: prod.xProd || '',
        codigoBarras: prod.cEAN || prod.cEANTrib || '',
        quantidade: parseFloat(prod.qCom || prod.qTrib || 0),
        unidade: prod.uCom || 'UN',
        valorUnitario: parseFloat(prod.vUnCom || prod.vProd || 0),
        valorTotal: parseFloat(prod.vProd || 0),
        dataValidade: null, // NF-e não costula trazer validade
      }
    })

    const resultado = {
      fornecedorNome: emit.xNome || '',
      fornecedorCnpj: emit.CNPJ || '',
      numeroNota: ide.nNF || ide.id || '',
      dataEmissao: ide.dhEmi || ide.dEmi || new Date().toISOString(),
      valorTotal: parseFloat(icmsTotal.vNF || 0),
      itens: itensExtraidos,
    }

    return NextResponse.json(resultado)
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao importar XML' }, { status: 500 })
  }
}