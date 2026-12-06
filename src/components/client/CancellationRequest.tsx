import { useState } from 'react';
import { Clock3 } from 'lucide-react';
import type { Order } from '../../lib/types';
import { actions } from '../../lib/store';

interface Props {
  order: Order;
}

export function CancellationRequest({ order }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mt-3 w-full rounded-xl border border-brand-red/30 bg-red-50 py-2.5 text-sm font-bold text-brand-red transition-colors hover:bg-red-100"
      >
        Não quero mais o pedido — Cancelar
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50">
              <Clock3 className="h-6 w-6 text-brand-red" />
            </div>
            <h3 className="mt-3 text-center text-base font-extrabold text-slate-900">
              Cancelar o pedido {order.id}?
            </h3>
            <p className="mt-1 text-center text-sm leading-relaxed text-slate-500">
              O pedido ficará em aberto para o caixa do Açougue & Fábrica de Espetos avaliar. Se nenhum item tiver
              sido preparado ou servido, você será liberado sem consumo.
            </p>
            <label className="block mt-3 text-sm font-bold text-slate-400">
              Motivo do cancelamento
            </label>
            <textarea
              id="cancellation-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Conte ao caixa o motivo (opcional)"
              className="mt-1 w-full rounded-xl border border-client-border bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-brand-red"
            />
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl border border-client-border py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Voltar
              </button>
              <button
                onClick={() => {
                  actions.requestCancellation(
                    order.id,
                    reason.trim() || 'Cliente desistiu do pedido',
                  );
                  setOpen(false);
                }}
                className="flex-1 rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 hover:bg-brand-redDark active:scale-95"
              >
                Solicitar Cancelamento
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
