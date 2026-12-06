'use client'

import React, { useState, useEffect } from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Megaphone, Tag, Copy, Smartphone, Layout, Link as LinkIcon, RotateCcw } from 'lucide-react'

interface MarketingConfig {
  [chave: string]: string
}

export default function MarketingPage() {
  const [config, setConfig] = useState<MarketingConfig>({})
  const [loading, setLoading] = useState(true)
  const [copiado, setCopiado] = useState<string | null>(null)

  useEffect(() => {
    carregarConfig()
  }, [])

  async function carregarConfig() {
    try {
      const res = await fetch('/api/marketing')
      const data = await res.json()
      setConfig(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function salvarConfig(chave: string, valor: string, descricao?: string) {
    try {
      await fetch('/api/marketing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chave, valor, descricao }),
      })
      setConfig((prev) => ({ ...prev, [chave]: valor }))
    } catch (err) {
      console.error(err)
      alert('Erro ao salvar configuração')
    }
  }

  function copiarTexto(texto: string) {
    navigator.clipboard.writeText(texto)
    setCopiado(texto)
    setTimeout(() => setCopiado(null), 2000)
  }

  function abrirWhatsApp(texto: string) {
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`
    window.open(url, '_blank')
  }

  const bannerAtivo = config['pao-alho-premium-banner-ativo'] === 'true'
  const fotoUrl = config['pao-alho-premium-foto-url'] || ''
  const precoUpsell = config['pao-alho-premium-preco-upsell'] || '11.90'

  const precoVarejo = '16.90'
  const precoCliente = '14.50'
  const precoRevendedor = '11.50'

  const textoWhatsapp = `🧄 *LANÇAMENTO PREMIUM - FÁBRICA DE ESPETOS*\n\nPão de Alho Artesanal - Pacote com 3 Unidades a Vácuo!\n\nCrocante por fora, absurdamente cremoso por dentro. Pronto em 7 min na brasa ou AirFryer!\n\n💰 De R$ ${precoVarejo} por apenas R$ ${precoCliente} para clientes cadastrados!\n🔥 Oferta "Compre Junto": R$ ${precoUpsell}\n\n📍 Pentecoste - CE\n📲 Retirada no balcão ou delivery.\n\nGaranta já o seu!`

  const textoInstagram = `🧄 LANÇAMENTO PREMIUM 🧄\n\nPão de Alho Artesanal da Fábrica de Espetos - Pacote com 3 Unidades a Vácuo!\n\nCrocante por fora, absurdamente cremoso por dentro. Pronto em 7 min na brasa ou AirFryer!\n\n💰 De R$ ${precoVarejo} por R$ ${precoCliente} (clientes cadastrados)\n🔥 Oferta "Compre Junto": R$ ${precoUpsell}\n\n📍 Pentecoste - CE\n📲 Retirada ou delivery\n\n#FabricaDeEspetos #PaoDeAlho #PentecosteCE #Churrasco #LancamentoPremium`

  const textoCupom = `CUPOM DE FINAL DE SEMANA - PENTECOSTE CE\n\n🧄 Pão de Alho Premium (3 unid. a vácuo)\nDe R$ ${precoVarejo} por R$ ${precoCliente}\n🔥 Compre Junto: R$ ${precoUpsell}\n\nVálido para retirada no balcão ou delivery em Pentecoste - CE.\nAproveite!`

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Marketing & Promoções</h1>
        <p className="text-muted-foreground">
          Edite banners da página inicial, preços promocionais e gere textos prontos para divulgação — Fábrica de Espetos, Pentecoste - CE
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coluna esquerda: Edição de Banner e Preços */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Banner Pão de Alho Premium (Home)</CardTitle>
              <Switch
                checked={bannerAtivo}
                onCheckedChange={(v) =>
                  salvarConfig('pao-alho-premium-banner-ativo', v ? 'true' : 'false')
                }
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ative ou desative a exibição do banner promocional na página inicial da vitrine.
              </p>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">URL da Foto do Produto</label>
                <Input
                  value={fotoUrl}
                  onChange={(e) =>
                    salvarConfig('pao-alho-premium-foto-url', e.target.value)
                  }
                  placeholder="https://exemplo.com/foto-pao-alho.jpg"
                />
              </div>
              <div className="flex items-center gap-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
                <img
                  src={fotoUrl || 'https://images.unsplash.com/photo-1559338352-14d3c790909b?w=400&q=80'}
                  alt="Pão de Alho"
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div>
                  <p className="text-xs font-medium text-amber-800">Visualização do banner</p>
                  <p className="text-[10px] text-amber-600">
                    Ativo: {bannerAtivo ? 'Sim' : 'Não'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preços Promocionais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Preço Varejo (R$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={precoVarejo}
                    readOnly
                    className="bg-muted/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Preço Cliente Cadastrado (R$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={precoCliente}
                    readOnly
                    className="bg-muted/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Preço "Compre Junto" / Oferta Relâmpago (R$)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={precoUpsell}
                  onChange={(e) =>
                    salvarConfig('pao-alho-premium-preco-upsell', e.target.value)
                  }
                />
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-xs text-blue-800">
                  Os preços de varejo e cliente cadastrado são definidos no cadastro do produto
                  e na ficha técnica. Use este campo apenas para o preço promocional "Compre Junto"
                  exibido no carrinho.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coluna direita: Gerador de Textos */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Gerador de Textos para Divulgação</CardTitle>
              <CardDescription>
                Textos prontos copiando automaticamente os preços do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Megaphone className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">WhatsApp Status / Lista de Transmissão</h4>
                    <p className="text-xs text-muted-foreground">
                      Copie e envie para seus clientes de Pentecoste - CE
                    </p>
                  </div>
                </div>
                <textarea
                  value={textoWhatsapp}
                  readOnly
                  className="w-full h-32 rounded-md border border-input bg-muted/50 p-3 text-sm font-mono text-foreground"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => copiarTexto(textoWhatsapp)}
                    className="flex-1 bg-primary text-primary-foreground"
                  >
                    <Copy className="h-3 w-3 mr-1" /> Copiar Texto
                  </Button>
                  <Button
                    onClick={() => abrirWhatsApp(textoWhatsapp)}
                    variant="outline"
                    className="flex-1"
                  >
                    <Smartphone className="h-3 w-3 mr-1" /> Abrir WhatsApp
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Layout className="h-5 w-5 text-indigo-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Legenda Instagram</h4>
                    <p className="text-xs text-muted-foreground">
                      Pronto para postar com hashtags
                    </p>
                  </div>
                </div>
                <textarea
                  value={textoInstagram}
                  readOnly
                  className="w-full h-32 rounded-md border border-input bg-muted/50 p-3 text-sm font-mono text-foreground"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => copiarTexto(textoInstagram)}
                    className="flex-1 bg-indigo-600 text-white"
                  >
                    <Copy className="h-3 w-3 mr-1" /> Copiar Texto
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <LinkIcon className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Cupom de Fim de Semana</h4>
                    <p className="text-xs text-muted-foreground">
                      Para impressão ou envio por SMS
                    </p>
                  </div>
                </div>
                <textarea
                  value={textoCupom}
                  readOnly
                  className="w-full h-32 rounded-md border border-input bg-muted/50 p-3 text-sm font-mono text-foreground"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => copiarTexto(textoCupom)}
                    className="flex-1 bg-green-600 text-white"
                  >
                    <Copy className="h-3 w-3 mr-1" /> Copiar Texto
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {copiado && (
            <Card className="bg-green-50 border border-green-100 rounded-lg p-4">
              <CardContent>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-green-600 animate-spin" />
                  <span className="text-sm text-green-700 font-medium">
                    Texto copiado para a área de transferência!
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}