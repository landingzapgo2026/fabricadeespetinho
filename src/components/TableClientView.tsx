import { useState } from 'react';
import { Phone, Clock3, Check } from 'lucide-react';
import type { Order } from '../lib/types';
import { formatBRL } from '../lib/utils';
import { actions, useAppState } from '../lib/store';
import { MenuAndCart } from './MenuAndCart';
import { TablePicker } from './client/TablePicker';
import { TableHeader } from './client/TableHeader';
import { OrderTimeline } from './client/OrderTimeline';
import { CancellationRequest } from './client/CancellationRequest';
import { CheckoutPanel } from './client/PaymentPanel';
import { RatingScreen } from './client/RatingScreen';

export function TableClientView() {
  const { activeTable, waiterCalls } = useAppState();

  if (!activeTable) return <TablePicker activeTable={activeTable} profile="cliente" />;

  return (
    <div className="pb-32">
      <TableHeader table={activeTable} />
      <Tabs table={activeTable} />

      {waiterCalls.some((c) => c.table === activeTable && !c.resolved) ? (
        <button
          onClick={() => actions.resolveAllCallsForTable(activeTable)}
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-brand-amber px-5 py-3 text-sm font-extrabold text-white shadow-2xl shadow-brand-amber/40 transition-all hover:bg-amber-600 active:scale-95"
          aria-label="Garçom a caminho — finalizar chamado"
        >
          <Phone size={14} aria-hidden="true" />
          Garçom a caminho…
        </button>
      ) : (
        <button
          onClick={() => actions.callWaiter(activeTable)}
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-brand-amber px-5 py-3 text-sm font-extrabold text-white shadow-2xl shadow-brand-amber/40 transition-all hover:bg-amber-600 active:scale-95 animate-pulse-red"
          aria-label="Chamar Garçom"
        >
          <Phone size={14} aria-hidden="true" />
          Chamar Garçom
        </button>
      )}
    </div>
  );
}

function Tabs({ table }: { table: string }) {
  const [tab, setTab] = useState<'menu' | 'pedido'>('menu');
  const { orders, waiterCalls } = useAppState();
  const myOrder = orders.find(
    (o) =>
      o.origin === 'mesa' &&
      o.table === table &&
      o.status !== 'pago' &&
      o.status !== 'cancelado',
  );
  const cancelledOrder = orders.find(
    (o) => o.origin === 'mesa' && o.table === table && o.status === 'cancelado',
  );
  const callActive = waiterCalls.some((c) => c.table === table && !c.resolved);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex gap-1 rounded-2xl bg-white border border-client-border p-1 shadow-sm">
          {(
            [
              ['menu', 'Cardápio'],
              ['pedido', 'Meu Pedido'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-all ${
                tab === id ? 'bg-brand-red text-white shadow' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'menu' ? <MenuAndCart mode="mesa" /> : <MyOrder order={myOrder ?? cancelledOrder} table={table} />}

      {tab === 'menu' ? (
        <button
          onClick={() => actions.callWaiter(table)}
          disabled={callActive}
          className="fixed bottom-12 right-4 z-40 flex items-center gap-2 rounded-full bg-brand-amber px-5 py-3 text-sm font-extrabold text-white shadow-2xl shadow-brand-amber/40 transition-all hover:bg-amber-600 active:scale-95 disabled:opacity-60 animate-pulse-red"
          aria-label={callActive ? 'Garçom a caminho' : 'Chamar Garçom'}
        >
          <Phone size={14} aria-hidden="true" />
          {callActive ? 'Garçom a caminho...' : 'Chamar Garçom'}
        </button>
      ) : null}
    </>
  );
}

function MyOrder({ order, table }: { order?: Order; table: string }) {
  if (!order) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 text-center">
        <div className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M16 7V5" />
            <path d="M8 13h1" />
            <path d="M16 13h1" />
            <path d="M10 13h1" />
            <path d="M18 13h.01" />
          </svg>
        </div>
        <p className="mt-2 text-sm font-bold text-slate-500">Nenhum pedido ativo</p>
        <p className="text-sm text-slate-400">Faça seu pedido na aba Cardápio</p>
      </div>
    );
  }

  if (order.status === 'aguardando_avaliacao') {
    return <RatingScreen order={order} table={table} />;
  }

  if (order.status === 'cancelamento_solicitado') {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center shadow-sm animate-slide-up">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100" aria-hidden="true">
            <Clock3 className="h-7 w-7 text-brand-amber" />
          </div>
          <h3 className="mt-3 text-lg font-extrabold text-slate-900">
            Cancelamento em análise
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Seu pedido {order.id} está em aberto para o caixa do Açougue & Fábrica de Espetos avaliar. Se nenhum item
            tiver sido produzido ou servido, o valor será liberado e a mesa será fechada sem
            consumo.
          </p>
          <p className="mt-3 rounded-xl bg-white px-3 py-2 text-base font-semibold text-slate-600">
            Motivo registrado: {order.cancellationReason || 'não informado'}
          </p>
        </div>
      </div>
    );
  }

  if (order.status === 'cancelado') {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <div className="rounded-3xl border border-brand-emerald/30 bg-emerald-50 p-6 text-center shadow-sm animate-slide-up">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100" aria-hidden="true">
            <Check className="h-7 w-7 text-brand-emerald" />
          </div>
          <h3 className="mt-3 text-lg font-extrabold text-slate-900">Pedido cancelado</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            O caixa confirmou que não houve consumo na mesa {table}. Você já pode sair ou fazer um
            novo pedido.
          </p>
          <button
            onClick={() => actions.setActiveTable(null)}
            className="mt-4 w-full rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 hover:bg-brand-redDark active:scale-95"
          >
            Sair da Mesa
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-4">
      <OrderTimeline order={order} />

      <div className="rounded-2xl border border-client-border bg-white p-4 shadow-sm">
        <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-400">Itens</h4>
        <div className="mt-2 space-y-2">
          {order.items.map((i) => (
            <div key={i.uid} className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700">
                {i.qty}x {i.name}
              </span>
              <span className="font-bold text-slate-500">{formatBRL(i.unitPrice * i.qty)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1 border-t border-client-border pt-2 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-700">{formatBRL(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Taxa de Conveniência Digital</span>
            <span className="font-semibold text-slate-700">{formatBRL(order.convenienceFee)}</span>
          </div>
          <div className="flex justify-between pt-1">
            <span className="font-bold text-slate-900">Total</span>
            <span className="font-extrabold text-brand-red">{formatBRL(order.total)}</span>
          </div>
        </div>

        {order.status === 'entregue' ? <CheckoutPanel order={order} /> : null}
        {order.status === 'recebido' ? <CancellationRequest order={order} /> : null}
      </div>
    </div>
  );
}
