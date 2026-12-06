'use client'

import { useState } from 'react'
import { Link, usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Truck,
  CreditCard,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  MoreHorizontal,
  Calculator,
  Building2,
  FileText,
  Megaphone,
} from 'lucide-react'
import { cn } from '@/components/ui'
import { Button } from '@/components/ui/button'

const navigation = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    name: 'PDV Balcão',
    href: '/pdv',
    icon: CreditCard,
  },
  {
    name: 'Pedidos',
    href: '/admin/orders',
    icon: ShoppingCart,
  },
  {
    name: 'Estoque',
    href: '/admin/stock',
    icon: Package,
  },
  {
    name: 'Entregas (Bairros)',
    href: '/admin/delivery',
    icon: Truck,
  },
  {
    name: 'Financeiro',
    href: '/admin/finance',
    icon: BarChart3,
  },
  {
    name: 'Usuários',
    href: '/admin/users',
    icon: User,
  },
  {
    name: 'Precificação',
    href: '/admin/precificacao',
    icon: Calculator,
  },
  {
    name: 'Fornecedores',
    href: '/admin/fornecedores',
    icon: Building2,
  },
  {
    name: 'Notas de Entrada',
    href: '/admin/notas-entrada',
    icon: FileText,
  },
  {
    name: 'Marketing & Promoções',
    href: '/admin/marketing',
    icon: Megaphone,
  },
]

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-background border-r border-border flex flex-col transition-all duration-300">
      <div className="flex items-center justify-between h-16 px-4 border-b border-border bg-background/50">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="mr-2 p-1 rounded hover:bg-muted"
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <MoreHorizontal className="h-5 w-5" />
          ) : (
            <X className="h-5 w-5" />
          )}
        </button>
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2">
            <span className="text-xl font-bold text-primary">FE</span>
            <span className="font-bold text-lg tracking-tighter">Fábrica de Espetos</span>
          </Link>
        )}
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {!collapsed && item.name}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <Link
          href="/login"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-destructive hover:bg-muted/50"
        >
          <LogOut className="h-4 w-4" />
          {collapsed ? 'Sair' : 'Sair da Conta'}
        </Link>
      </div>
    </aside>
  )
}