'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import { Plus, Camera, Upload, FileText, Save, AlertTriangle, Truck, Barcode, Search } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface ItemNota {
  id: string
  codigoBarras?: string
  descricaoNota: string
  unidade: 'KG' | 'UN' | 'CX' | 'PCT'
  quantidade: number
  valorUnitario: number
  valorTotal: number
  dataValidade?: string
  vinculoTipo: 'PRODUTO' | 'INSUMO' | 'NOVO'
  produtoId?: number
  insumoId?: number
  produtoNome?: string
  insumoNome?: string
}

type TabModo = 'scanner' | 'foto' | 'xml' | 'conferencia'

export default function NotasEntradaPage() {
  const [modo, setModo] = useState<TabModo>('scanner')
  const [openScanner, setOpenScanner] = useState(false)
  const [itens, setItens] = useState<ItemNota[]>([])
  const [nota, setNota] = useState({
    numeroNota: '',
    chaveAcesso: '',
    fornecedorNome: '',
    fornecedorCnpj: '',
    dataEmissao: new Date().toISOString().split('T')[0],
    valorTotal: 0,
  })
  const [loading, setLoading] = useState(false)
  [openScanner]
  const [produtos, setProdutos] = useState<any[]>([])
  const [insumos, setInsumos] = useState<any[]>([])

  useEffect(() => {
    carregarCadastros()
  }, [])

  async function carregarCadastros() {
    try {
      const [p, i] = await Promise.all([
        prisma.product.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
        prisma.insumo.findMany({ orderBy: { nome: 'asc' } }),
      ])
      setProdutos(p)
      setInsumos(i)
    } catch (err) {
      console.error(err)
    }
  }

  async function escanearQRCode(codigo: string) {
    // Simular leitura de QR Code - busca na nota ou chave de acesso
    setNota((prev) => ({ ...prev, chaveAcesso: codigo }))
    setModo('conferencia')
  }

  async function importarImagem(file: File) {
    const formData = new FormData()
    formData.append('file', file)

    setLoading(true)
    try {
      // Converter para base64 e enviar para API de extração
      const arrayBuffer = await file.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')
      const dataUrl = `data:${file.type};base64,${base64}`

      const res = await fetch('/api/notas/extrair-imagem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: dataUrl }),
      })

      const data = await res.json()
      if (data.itens && Array.isArray(data.itens)) {
        setNota({
          numeroNota: data.numeroNota || '',
          chaveAcesso: '',
          fornecedorNome: data.fornecedorNome || '',
          fornecedorCnpj: data.fornecedorCnpj || '',
          dataEmissao: data.dataEmissao || new Date().toISOString().split('T')[0],
          valorTotal: data.valorTotal || 0,
        })
        setItens(
          data.itens.map((item: any) => ({
            id: crypto.randomUUID(),
            codigoBarras: item.codigoBarras || undefined,
            descricaoNota: item.descricao || '',
            unidade: (item.unidade as 'KG' | 'UN' | 'CX' | 'PCT') || 'UN',
            quantidade: parseFloat(item.quantidade) || 0,
            valorUnitario: parseFloat(item.valorUnitario) || 0,
            valorTotal: parseFloat(item.valorTotal) || 0,
            dataValidade: item.dataValidade || undefined,
            vinculoTipo: 'NOVO',
            produtoId: undefined,
            insumoId: undefined,
          }))
        )
        setModo('conferencia')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao processar imagem da nota')
    } finally {
      setLoading(false)
    }
  }

  async function importarXML(xmlContent: string) {
    setLoading(true)
    try {
      const res = await fetch('/api/notas/importar-xml', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ xmlContent }),
      })

      const data = await res.json()
      if (data.itens && Array.isArray(data.itens)) {
        setNota({
          numeroNota: data.numeroNota || '',
          chaveAcesso: '',
          fornecedorNome: data.fornecedorNome || '',
          fornecedorCnpj: data.fornecedorCnpj || '',
          dataEmissao: data.dataEmissao || new Date().toISOString().split('T')[0],
          valorTotal: data.valorTotal || 0,
        })
        setItens(
          data.itens.map((item: any) => ({
            id: crypto.randomUUID(),
            codigoBarras: item.codigoBarras || undefined,
            descricaoNota: item.descricao || '',
            unidade: (item.unidade as 'KG' | 'UN' | 'CX' | 'PCT') || 'UN',
            quantidade: parseFloat(item.quantidade) || 0,
            valorUnitario: parseFloat(item.valorUnitario) || 0,
            valorTotal: parseFloat(item.valorTotal) || 0,
            dataValidade: item.dataValidade || undefined,
            vinculoTipo: 'NOVO',
            produtoId: undefined,
            insumoId: undefined,
          }))
        )
        setModo('conferencia')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao importar XML da NF-e')
    } finally {
      setLoading(false)
    }
  }

  function adicionarItemManual() {
    setItens([
      ...itens,
      {
        id: crypto.randomUUID(),
        codigoBarras: undefined,
        descricaoNota: '',
        unidade: 'UN',
        quantidade: 0,
        valorUnitario: 0,
        valorTotal: 0,
        dataValidade: undefined,
        vinculoTipo: 'NOVO',
        produtoId: undefined,
        insumoId: undefined,
      },
    ])
  }

  function removerItem(id: string) {
    setItens(itens.filter((i) => i.id !== id))
  }

  function atualizarItem(id: string, campo: string, valor: any) {
    setItens(
      itens.map((i) => {
        if (i.id === id) {
          const atualizado = { ...i, [campo]: valor }
          if (campo === 'quantidade' || campo === 'valorUnitario') {
            atualizado.valorTotal =
              parseFloat(atualizado.quantidade) * parseFloat(atualizado.valorUnitario)
          }
          return atualizado
        }
        return i
      })
    )
  }

  function vincularProduto(id: string, produtoId: number) {
    setItens(
      itens.map((i) =>
        i.id === id
          ? {
              ...i,
              vinculoTipo: 'PRODUTO' as const,
              produtoId,
              insumoId: undefined,
              produtoNome: produtos.find((p) => p.id === produtoId)?.name,
            }
          : i
      )
    )
  }

  function vincularInsumo(id: string, insumoId: number) {
    setItens(
      itens.map((i) =>
        i.id === id
          ? {
              ...i,
              vinculoTipo: 'INSUMO' as const,
              insumoId,
              produtoId: undefined,
              insumoNome: insumos.find((ins) => ins.id === insumoId)?.nome,
            }
          : i
      )
    )
  }

  async function confirmarEntrada() {
    setLoading(true)
    try {
      const res = await fetch('/api/notas-entrada', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...nota,
          itens: itens.map((i) => ({
            codigoBarras: i.codigoBarras,
            descricaoNota: i.descricaoNota,
            unidade: i.unidade,
            quantidade: i.quantidade,
            valorUnitario: i.valorUnitario,
            valorTotal: i.valorTotal,
            dataValidade: i.dataValidade,
            vinculoTipo: i.vinculoTipo,
            produtoId: i.produtoId,
            insumoId: i.insumoId,
          })),
        }),
      })

      if (res.ok) {
        // Confirmar e dar entrada no estoque
        const data = await res.json()
        const confirmarRes = await fetch(
          `/api/notas-entrada/confirmar?id=${data.id}`,
          { method: 'PATCH' }
        )

        if (confirmarRes.ok) {
          alert('Nota fiscal lançada com sucesso! Estoque atualizado.')
          setItens([])
          setNota({
            numeroNota: '',
            chaveAcesso: '',
            fornecedorNome: '',
            fornecedorCnpj: '',
            dataEmissao: new Date().toISOString().split('T')[0],
            valorTotal: 0,
          })
          setModo('scanner')
        } else {
          alert('Nota criada mas erro ao dar entrada no estoque')
        }
      } else {
        const err = await res.json()
        alert(err.message || 'Erro ao salvar nota fiscal')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao confirmar entrada de nota')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Notas Fiscais de Entrada</h1>
          <p className="text-muted-foreground">
            Receba, confira e dê entrada em notas fiscais de compra — Fábrica de Espetos, Pentecoste - CE
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setModo('scanner')}>
            <Barcode className="h-4 w-4 mr-2" /> Novo Escaneamento
          </Button>
          <Button
            onClick={adicionarItemManual}
            disabled={modo !== 'conferencia'}
            variant="outline"
          >
            <Plus className="h-4 w-4 mr-2" /> Item Manual
          </Button>
        </div>
      </div>

      <Tabs value={modo} onValueChange={setModo} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="scanner" onClick={() => setModo('scanner')}>
            <Barcode className="h-4 w-4 mr-2" /> QR Code / Código de Barras
          </TabsTrigger>
          <TabsTrigger value="foto" onClick={() => setModo('foto')}>
            <Camera className="h-4 w-4 mr-2" /> Foto da Nota
          </TabsTrigger>
          <TabsTrigger value="xml" onClick={() => setModo('xml')}>
            <FileText className="h-4 w-4 mr-2" /> Importar XML NF-e
          </TabsTrigger>
          <TabsTrigger value="conferencia" onClick={() => setModo('conferencia')}>
            <Truck className="h-4 w-4 mr-2" /> Conferência e Entrada
          </TabsTrigger>
        </TabsList>

        {/* Modo Scanner QR Code */}
        {modo === 'scanner' && (
          <Card>
            <CardHeader>
              <CardTitle>Escanear QR Code ou Código de Barras</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted/50 p-8 rounded-xl border border-border flex flex-col items-center justify-center gap-4">
                <Button
                  onClick={() => setOpenScanner(true)}
                  className="bg-primary text-primary-foreground py-4 px-8 rounded-lg shadow-lg"
                >
                  <Barcode className="h-5 w-5 mr-2" />
                  Abrir Câmera / Scanner
                </Button>
                <p className="text-sm text-muted-foreground">
                  Leia o QR Code da NFC-e/Danfe ou o código de barras de 44 dígitos da chave de acesso.
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Cole a chave de acesso (44 dígitos)"
                    value={nota.chaveAcesso}
                    onChange={(e) => setNota({ ...nota, chaveAcesso: e.target.value })}
                    className="w-64"
                  />
                  <Button
                    onClick={() => {
                      if (nota.chaveAcesso) escanearQRCode(nota.chaveAcesso)
                    }}
                  >
                    Usar Chave
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Modo Foto */}
        {modo === 'foto' && (
          <Card>
            <CardHeader>
              <CardTitle>Tirar Foto ou Enviar Imagem da Nota Fiscal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center justify-center gap-4 p-8 border-2 border-dashed border-border rounded-xl bg-muted/50">
                <label className="flex flex-col items-center justify-center gap-2 cursor-pointer">
                  <Upload className="h-8 w-8 text-primary" />
                  <span className="font-medium">Selecionar imagem da nota</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) importarImagem(f)
                    }}
                  />
                </label>
                <p className="text-sm text-muted-foreground">
                  Suporta foto da nota fiscal (JPG, PNG). A extração usa IA quando configurada.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Modo XML */}
        {modo === 'xml' && (
          <Card>
            <CardHeader>
              <CardTitle>Importar XML da NF-e</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center justify-center gap-4 p-8 border-2 border-dashed border-border rounded-xl bg-muted/50">
                <label className="flex flex-col items-center justify-center gap-2 cursor-pointer">
                  <FileText className="h-8 w-8 text-primary" />
                  <span className="font-medium">Selecionar arquivo XML</span>
                  <input
                    type="file"
                    accept=".xml"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) {
                        const reader = new FileReader()
                        reader.onload = (ev) => {
                          importarXML(ev.target?.result as string)
                        }
                        reader.readAsText(f)
                      }
                    }}
                  />
                </label>
                <p className="text-sm text-muted-foreground">
                  Importa 100% dos itens, EANs e preços instantaneamente sem API paga.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Modo Conferência */}
        {modo === 'conferencia' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Dados da Nota Fiscal</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Número da Nota</label>
                  <Input
                    value={nota.numeroNota}
                    onChange={(e) => setNota({ ...nota, numeroNota: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Fornecedor</label>
                  <Input
                    value={nota.fornecedorNome}
                    onChange={(e) => setNota({ ...nota, fornecedorNome: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">CNPJ</label>
                  <Input
                    value={nota.fornecedorCnpj}
                    onChange={(e) => setNota({ ...nota, fornecedorCnpj: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Data Emissão</label>
                  <Input
                    type="date"
                    value={nota.dataEmissao}
                    onChange={(e) => setNota({ ...nota, dataEmissao: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Valor Total (R$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={nota.valorTotal}
                    onChange={(e) => setNota({ ...nota, valorTotal: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex items-center justify-between">
                <CardTitle>Itens da Nota - Conferência</CardTitle>
                <Button onClick={adicionarItemManual} size="sm">
                  <Plus className="h-3 w-3 mr-1" /> Adicionar Item
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="p-3">Descrição</th>
                        <th className="p-3 text-center">Código Barras</th>
                        <th className="p-3 text-center">Qtde</th>
                        <th className="p-3 text-center">Unid.</th>
                        <th className="p-3 text-right">Custo Unit.</th>
                        <th className="p-3 text-right">Total</th>
                        <th className="p-3 text-center">Vínculo</th>
                        <th className="p-3 text-center">Validade</th>
                        <th className="p-3">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {itens.length === 0 ? (
                        <tr>
                          <td colSpan="9" className="p-6 text-center text-muted-foreground">
                            Nenhum item na conferência.
                          </td>
                        </tr>
                      ) : (
                        itens.map((item) => (
                          <tr key={item.id} className="border-b">
                            <td className="p-3">
                              <Input
                                value={item.descricaoNota}
                                onChange={(e) =>
                                  atualizarItem(item.id, 'descricaoNota', e.target.value)
                                }
                                className="bg-transparent border-none text-sm w-full focus:ring-0"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <Input
                                value={item.codigoBarras || ''}
                                onChange={(e) =>
                                  atualizarItem(item.id, 'codigoBarras', e.target.value || undefined)
                                }
                                className="bg-transparent border-none text-xs font-mono w-full focus:ring-0"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <Input
                                type="number"
                                step="0.001"
                                value={item.quantidade}
                                onChange={(e) =>
                                  atualizarItem(item.id, 'quantidade', parseFloat(e.target.value) || 0)
                                }
                                className="bg-transparent border-none text-sm w-20 text-center focus:ring-0"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <Select
                                value={item.unidade}
                                onValueChange={(v) =>
                                  atualizarItem(item.id, 'unidade', v as any)
                                }
                              >
                                <SelectTrigger className="w-full p-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="KG">KG</SelectItem>
                                  <SelectItem value="UN">UN</SelectItem>
                                  <SelectItem value="CX">CX</SelectItem>
                                  <SelectItem value="PCT">PCT</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-3 text-right">
                              <Input
                                type="number"
                                step="0.01"
                                value={item.valorUnitario}
                                onChange={(e) =>
                                  atualizarItem(item.id, 'valorUnitario', parseFloat(e.target.value) || 0)
                                }
                                className="bg-transparent border-none text-sm w-24 text-right focus:ring-0"
                              />
                            </td>
                            <td className="p-3 text-right font-medium">
                              {formatCurrency(item.valorTotal)}
                            </td>
                            <td className="p-3 text-center">
                              <div className="flex items-center gap-1">
                                {item.vinculoTipo === 'PRODUTO' && item.produtoNome && (
                                  <Badge variant="secondary" className="text-xs">
                                    {item.produtoNome}
                                  </Badge>
                                )}
                                {item.vinculoTipo === 'INSUMO' && item.insumoNome && (
                                  <Badge variant="secondary" className="text-xs">
                                    {item.insumoNome}
                                  </Badge>
                                )}
                                {item.vinculoTipo === 'NOVO' && (
                                  <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                    Novo
                                  </Badge>
                                )}
                              </div>
                              <div className="mt-1 flex gap-1">
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    const p = produtos.find(
                                      (pr) =>
                                        pr.name
                                          .toLowerCase()
                                          .includes(item.descricaoNota.toLowerCase())
                                    )
                                    if (p) vincularProduto(item.id, p.id)
                                  }}
                                >
                                  Vincular Produto
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    const ins = insumos.find(
                                      (i) =>
                                        i.nome
                                          .toLowerCase()
                                          .includes(item.descricaoNota.toLowerCase())
                                    )
                                    if (ins) vincularInsumo(item.id, ins.id)
                                  }}
                                >
                                  Vincular Insumo
                                </Button>
                              </div>
                            </td>
                            <td className="p-3 text-center">
                              <Input
                                type="date"
                                value={item.dataValidade || ''}
                                onChange={(e) =>
                                  atualizarItem(item.id, 'dataValidade', e.target.value || undefined)
                                }
                                className="bg-transparent border-none text-xs w-full focus:ring-0"
                              />
                            </td>
                            <td className="p-3">
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => removerItem(item.id)}
                                className="h-7 w-7 p-0"
                              >
                                <AlertTriangle className="h-3 w-3" />
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end pt-4">
              <Button
                onClick={confirmarEntrada}
                disabled={loading || itens.length === 0}
                className="bg-primary text-primary-foreground py-3 px-8 rounded-lg shadow-lg shadow-primary/20"
              >
                {loading ? (
                  <Save className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Confirmar e Dar Entrada no Estoque
              </Button>
            </div>
          </>
        )}
      </Tabs>

      {/* Scanner Modal */}
      <Dialog open={openScanner} onOpenChange={setOpenScanner}>
        <DialogContent className="max-w-lg p-0">
          <DialogHeader>
            <DialogTitle>Scanner de Código de Barras</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-sm text-muted-foreground mb-4">
              Aponte a câmera para o código de barras da nota fiscal ou embalagem do produto.
            </p>
            <div className="bg-black rounded-lg h-64 flex items-center justify-center">
              <Barcode className="h-12 w-12 text-gray-400" />
              <p className="mt-2 text-xs text-gray-400">Câmera será ativada aqui</p>
            </div>
            <div className="mt-4 flex gap-2">
              <Input
                placeholder="Ou digite o código manualmente"
                className="flex-1"
              />
              <Button onClick={() => {}}>Ler Código</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}