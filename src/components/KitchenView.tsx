import { useState } from 'react';
import { Flame, CheckCircle2, Clock3, Utensils, Coffee } from 'lucide-react';
import type { Order, Sector } from '../lib/types';
import { actions, useAppState } from '../lib/store';
import { formatBRL, formatTime } from '../lib/utils';
import { SECTOR_LABELS } from '../lib/data';

const SECTORS: Sector[] = ['espeteria', 'acougue', 'copa'];

export function KitchenView() {
  const [sector, setSector] = useState<Sector>('espeteria');
  const { orders } = useAppState();

  const active = orders.filter(
    (o) =>
      o.status !== 'pago' &&
      o.status !== 'aguardando_avaliacao' &&
      o.status !== 'cancelamento_solicitado' &&
      o.status !== 'cancelado',
  );

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-4">
      <div className="flex gap-1 rounded-2xl bg-ops-surface p-1 border border-ops-border">
        {SECTORS.map((s) => {
          const Icon = s === 'acougue' ? Flame : s === 'espeteria' ? Utensils : Coffee;
          const count = active.filter((o) => o.items.some((i) => i.sector === s && !o.sectorDone[s])).length;
          return (
            <button
              key={s}
              onClick={() => setSector(s)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${
                sector === s ? 'bg-brand-red text-white shadow' : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              <Icon size={14} />
              {SECTOR_LABELS[s]}
              {count ? (
                <span className="rounded-full bg-white/20 px-1.5 text-sm">{count}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {active.length ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {active.map((o) => (
            <OrderCard key={o.id} order={o} sector={sector} />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-sm text-slate-500">
          Nenhum pedido ativo no setor {SECTOR_LABELS[sector]}.
        </p>
      )}
    </div>
  );
}

function OrderCard({ order, sector }: { order: Order; sector: Sector }) {
  const items = order.items.filter((i) => i.sector === sector);
  if (!items.length) return null;
  const done = order.sectorDone[sector];
  const allDone = Object.values(order.sectorDone).every(Boolean);

  return (
    <div
      className={`rounded-2xl border-2 p-4 transition-all ${
        done ? 'border-brand-emerald/40 bg-ops-surface' : 'border-brand-amber/50 bg-ops-surface'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
            {order.origin === 'mesa' ? `Mesa ${order.table}` : order.deliveryMode === 'retirada' ? 'Retirada' : 'Delivery'}
          </p>
          <p className="text-lg font-extrabold text-white">{order.id}</p>
          <p className="text-sm text-slate-400">
            {formatTime(order.createdAt)} · {formatBRL(order.total)}
          </p>
        </div>
        {done ? (
          <span className="flex items-center gap-1 rounded-full bg-brand-emerald/20 px-2 py-1 text-sm font-extrabold text-brand-emerald">
            <CheckCircle2 size={11} /> Setor concluído
          </span>
        ) : allDone ? (
          <span className="rounded-full bg-amber-500/20 px-2 py-1 text-sm font-extrabold text-amber-400">
            Pronto para entregar
          </span>
        ) : null}
      </div>

      <div className="mt-3 space-y-2">
        {items.map((i) => (
          <div key={i.uid} className="rounded-xl bg-black/20 p-2.5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-extrabold text-white">
                {i.qty}x {i.name}
              </p>
            </div>
            {i.sides?.length ? (
              <p className="mt-0.5 text-sm text-slate-400">
                {i.sides.map((s) => s.name).join(' + ')}
              </p>
            ) : null}
            {i.drinkTiming ? (
              <span
                className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-extrabold ${
                  i.drinkTiming === 'antes'
                    ? 'bg-brand-red/20 text-red-300'
                    : 'bg-blue-500/20 text-blue-300'
                }`}
              >
                <Clock3 size={9} />
                {i.drinkTiming === 'antes'
                  ? 'SERVIR ANTES'
                  : 'SERVIR JUNTO COM A COMIDA'}
              </span>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {SECTORS.map((s) => (
            <span
              key={s}
              title={SECTOR_LABELS[s]}
              className={`h-1.5 w-8 rounded-full ${
                order.sectorDone[s] ? 'bg-brand-emerald' : 'bg-slate-600'
              }`}
            />
          ))}
        </div>
        <button
          onClick={() => {
            if (!done) {
              actions.markSectorDone(order.id, sector);
              const next = { ...order.sectorDone, [sector]: true };
              if (Object.values(next).every(Boolean)) {
                actions.advanceOrder(order.id, 'A Caminho da Mesa', 'caminho');
              }
            }
          }}
          disabled={done}
          className={`rounded-xl px-4 py-2 text-base font-extrabold transition-all active:scale-95 ${
            done
              ? 'bg-brand-emerald/20 text-brand-emerald'
              : 'bg-brand-emerald text-white hover:bg-emerald-700'
          }`}
        >
          {done ? 'Concluído' : 'Marcar Pronto'}
        </button>
      </div>
    </div>
  );
}
