import type { Order } from '../../lib/types';

const TIMELINE = ['Recebido', 'Na Brasa/Cozinha', 'A Caminho da Mesa', 'Entregue'] as const;

interface Props {
  order: Order;
}

export function OrderTimeline({ order }: Props) {
  const idx = order.timeline.map((t) => t.label).lastIndexOf('Entregue') >= 0
    ? 3
    : order.timeline.map((t) => t.label).lastIndexOf('A Caminho da Mesa') >= 0
      ? 2
      : order.timeline.map((t) => t.label).lastIndexOf('Na Brasa/Cozinha') >= 0
        ? 1
        : 0;

  return (
    <div className="rounded-2xl border border-client-border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-400">
          Acompanhamento
        </h4>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-sm font-bold text-slate-500">
          {order.id}
        </span>
      </div>
      <div className="mt-4 flex items-center">
        {TIMELINE.map((label, i) => (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-extrabold transition-all ${
                  i <= idx
                    ? 'bg-brand-emerald text-white shadow-md shadow-brand-emerald/30'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`mt-1 w-16 text-center text-sm font-bold leading-tight ${
                  i <= idx ? 'text-brand-emerald' : 'text-slate-400'
                }`}
              >
                {label}
              </span>
            </div>
            {i < TIMELINE.length - 1 ? (
              <div
                className={`mx-1 h-0.5 flex-1 rounded ${i < idx ? 'bg-brand-emerald' : 'bg-slate-100'}`}
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
