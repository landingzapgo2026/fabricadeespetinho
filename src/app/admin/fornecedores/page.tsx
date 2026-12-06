'use client'

import React, { useState, useEffect } from 'react'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Plus, Phone, Truck, Filter, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

export default function FornecedoresPage() {
  const [fornecedores, setFornecedores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoria, setCategoria] = useState('')

  useEffect(() => {
    carregarFornecedores()
  }, [search, categoria])

  async function carregarFornecedores() {
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (categoria) params.set('categoria', categoria)

      const res = await fetch(`/api/fornecedores?${params}`)
      const data = await res.json()
      setFornecedores(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const categorias = [
    'Bovino / Meio Boi',
    'Frango',
    'Suíno',
    'Carneiro',
    'Embalagens & Vácuo',
    'Temperos & Insumos',
    'Geral',
  ]

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Fornecedores</h1>
          <p className="text-muted-foreground">
            Cadastro e histórico de compras com fornecedores — Fábrica de Espetos, Pentecoste - CE
          </p>
        </div>
        <Button
          onClick={() => {
            // Abrir modal de novo fornecedor (simples redirect para criar)
            window.location.href = '/admin/fornecedores/novo'
          }}
        >
          <Plus className="h-4 w-4 mr-2" /> Novo Fornecedor
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative col-span-2 md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, fantasia, CNPJ ou vendedor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-1">Categoria</label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full border border-input rounded-md px-3 py-2 bg-background text-sm"
          >
            <option value="">Todas</option>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <Button
          onClick={carregarFornecedores}
          className="mt-8 md:mt-0"
          size="sm"
        >
          <RefreshCw className="h-3 w-3 mr-1" /> Atualizar
        </Button>
      </div>

      <Card>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Fornecedor</th>
                  <th className="p-3 text-center">Categoria</th>
                  <th className="p-3 text-center">Contato</th>
                  <th className="p-3 text-right">Total Comprado</th>
                  <th className="p-3 text-center">Notas</th>
                  <th className="p-3 text-center">Última Compra</th>
                  <th className="p-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {fornecedores.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-muted-foreground">
                      Nenhum fornecedor encontrado.
                    </td>
                  </tr>
                ) : (
                  fornecedores.map((f: any) => {
                    const totalNotas = f._count?.notasFiscais || 0
                    const ultimaNota = f.notasFiscais?.[0]
                    const totalComprado = ultimaNota?.valorTotal || 0
                    return (
                      <tr key={f.id} className="border-b hover:bg-muted/50">
                        <td className="p-3">
                          <div className="font-medium">{f.razaoSocial}</div>
                          {f.nomeFantasia && (
                            <div className="text-xs text-muted-foreground">{f.nomeFantasia}</div>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          <Badge variant="outline" className="text-xs">
                            {f.categoriaFornecimento}
                          </Badge>
                        </td>
                        <td className="p-3 text-center">
                          {f.nomeContato && (
                            <div className="font-medium text-sm">{f.nomeContato}</div>
                          )}
                          {f.telefoneWhatsapp && (
                            <a
                              href={`https://wa.me/${f.telefoneWhatsapp.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary text-xs hover:underline"
                            >
                              <Phone className="h-3 w-3 mr-1" /> WhatsApp
                            </a>
                          )}
                        </td>
                        <td className="p-3 text-right font-medium">
                          {formatCurrency(totalComprado)}
                        </td>
                        <td className="p-3 text-center">
                          <Badge variant="secondary" className="text-xs">
                            {totalNotas}
                          </Badge>
                        </td>
                        <td className="p-3 text-center text-xs text-muted-foreground">
                          {ultimaNota
                            ? new Date(ultimaNota.createdAt).toLocaleDateString('pt-BR')
                            : '—'}
                        </td>
                        <td className="p-3">
                          <Link
                            href={`/admin/fornecedores/${f.id}`}
                            className="text-primary text-sm hover:underline"
                          >
                            Ver Ficha
                          </Link>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}