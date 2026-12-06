import {
  Armchair,
  Bell,
  CheckCheck,
  Sparkles,
  Star,
  ClipboardList,
} from 'lucide-react';
import type { Order, TableStatus } from '../lib/types';
import { actions, useAppState } from '../lib/store';
import { formatBRL, formatTime } from '../lib/utils';

const STATUS_STYLE: Record<TableStatus, string> = {
  livre: 'border-brand-emerald bg-emerald-50 hover:border-brand-emerald',
  ocupada: 'border-brand-royal bg-blue-50 hover:border-brand-royal',
  chamando: 'border-brand-red bg-red-50 animate-pulse-red',
  limpeza: 'border-amber-400 bg-amber-50',
};

const STATUS_LABEL: Record<TableStatus, string> = {
  livre: 'Livre',
  ocupada: 'Ocupada',
  chamando: 'Chamando Garçom',
  limpeza: 'Aguardando Limpeza',
};

export function WaiterView() {
  const { tables, orders, waiterCalls, ratings } = useAppState();
  const openCalls = waiterCalls.filter((c) => !c.resolved);

  const orderByTable = (t: string): Order | undefined =>
    orders.find(
      (o) =>
        o.origin === 'mesa' &&
        o.table === t &&
        o.status !== 'pago' &&
        o.status !== 'cancelado',
    );

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-4">
      {openCalls.length ? (
        <div className="rounded-2xl border border-brand-red/30 bg-red-50 p-4">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-red">
            <Bell size={15} className="animate-pulse" />
            {openCalls.length} chamado(s) de garçom ativo(s)
          </h3>
          <div className="mt-2 space-y-2">
            {openCalls.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-sm"
              >
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Mesa {c.table}</p>
                  <p className="text-sm text-slate-400">Chamou às {formatTime(c.at)}</p>
                </div>
                <button
                  onClick={() => actions.resolveWaiterCall(c.id)}
                  className="flex items-center gap-1.5 rounded-lg bg-brand-emerald px-3 py-1.5 text-base font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCheck size={12} /> Finalizar Atendimento
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div>
        <h3 className="text-sm font-extrabold text-slate-100">Mapa do Salão</h3>
        <p className="text-base text-slate-400">
          {Object.values(tables).filter((t) => t.status === 'livre').length} mesas livres
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Object.entries(tables)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([num, info]) => {
          const order = orderByTable(num);
          const tableRating = ratings.find((r) => r.table === num);
          return (
            <div
              key={num}
              className={`rounded-2xl border-2 p-3.5 transition-all ${STATUS_STYLE[info.status]} bg-ops-surface`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Armchair
                    size={18}
                    className={
                      info.status === 'livre'
                        ? 'text-brand-emerald'
                        : info.status === 'ocupada'
                          ? 'text-brand-royal'
                          : info.status === 'chamando'
                            ? 'text-brand-red'
                            : 'text-amber-400'
                    }
                  />
                  <span className="text-lg font-extrabold text-white">{num}</span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-sm font-extrabold ${
                    info.status === 'livre'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : info.status === 'ocupada'
                        ? 'bg-blue-500/20 text-blue-400'
                        : info.status === 'chamando'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {STATUS_LABEL[info.status].toUpperCase()}
                </span>
              </div>

              {order ? (
                <div className="mt-2 space-y-1 rounded-xl bg-black/20 p-2">
                  <p className="text-sm font-bold text-slate-300">{order.id}</p>
                  <p className="text-sm text-slate-400">
                    {order.items.length} itens · {formatBRL(order.total)}
                  </p>
                </div>
              ) : null}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {order ? (
                  <button
                    onClick={() => {
                      actions.resolveAllCallsForTable(num);
                      actions.advanceOrder(order.id, 'Entregue', 'entregue');
                    }}
                    className="rounded-lg bg-brand-royal px-2.5 py-1.5 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    Entregar na Mesa
                  </button>
                ) : null}
                {info.status === 'chamando' ? (
                  <button
                    onClick={() => actions.resolveAllCallsForTable(num)}
                    className="rounded-lg bg-brand-emerald px-2.5 py-1.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    Finalizar Atendimento
                  </button>
                ) : null}
                {info.status === 'limpeza' ? (
                  <>
                    {tableRating ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-sm font-bold text-amber-400">
                        <Star size={10} className="fill-amber-400" /> {tableRating.stars}/5
                      </span>
                    ) : null}
                    <button
                      onClick={() => actions.freeTable(num)}
                      className="flex items-center gap-1 rounded-lg bg-brand-emerald px-2.5 py-1.5 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                      <Sparkles size={10} /> Confirmar Limpeza
                    </button>
                  </>
                ) : null}
                {info.status === 'ocupada' && !order ? (
                  <span className="rounded-lg bg-white/10 px-2.5 py-1.5 text-sm font-bold text-slate-400">
                    Sem pedido ativo
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-ops-border bg-ops-surface p-4">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
          <ClipboardList size={15} /> Últimas Avaliações
        </h3>
        {ratings.length ? (
          <div className="mt-2 space-y-2">
            {ratings.slice(0, 4).map((r) => (
              <div key={r.id} className="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={11}
                      className={n <= r.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}
                    />
                  ))}
                </div>
                <p className="text-base text-slate-300">
                  {r.table ? `Mesa ${r.table}` : 'Delivery'} ·{' '}
                  {r.feedback || <span className="italic text-slate-500">sem comentário</span>}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-base text-slate-500">Nenhuma avaliação ainda.</p>
        )}
      </div>
    </div>
  );
}
