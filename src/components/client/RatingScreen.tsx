import { useState } from 'react';
import { Star, Check } from 'lucide-react';
import type { Order } from '../../lib/types';
import { formatBRL } from '../../lib/utils';
import { actions } from '../../lib/store';

interface Props {
  order: Order;
  table: string;
}

export function RatingScreen({ order, table }: Props) {
  const [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState('');

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="rounded-3xl border border-client-border bg-white p-6 text-center shadow-xl animate-slide-up">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-emerald/10">
          <Check className="h-7 w-7 text-brand-emerald" />
        </div>
        <h3 className="mt-3 text-lg font-extrabold text-slate-900">Pagamento confirmado!</h3>
        <p className="text-sm text-slate-500">
          {formatBRL(order.paidAmount ?? order.total)} · Pedido {order.id}
        </p>

        <label className="mt-6 block text-sm font-extrabold text-slate-900">
          Como foi seu atendimento na mesa {table}?
        </label>
        <div className="mt-3 flex justify-center gap-1.5" role="radiogroup" aria-label="Avaliação">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setStars(n)}
              aria-pressed={n <= stars}
              className="transition-transform hover:scale-110"
            >
              <Star
                size={34}
                className={n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
              />
            </button>
          ))}
        </div>

        <label className="mt-4 block text-sm font-bold text-slate-400">
          Comentário (opcional)
        </label>
        <textarea
          id="rating-feedback"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Deixe um comentário"
          rows={3}
          className="mt-1 w-full rounded-xl border border-client-border bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-brand-red"
        />

        <button
          onClick={() => actions.rateOrder(order.id, stars, feedback)}
          disabled={!stars}
          className="mt-4 w-full rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 hover:bg-brand-redDark active:scale-95 disabled:opacity-40"
        >
          Enviar Avaliação e Encerrar
        </button>
        <p className="mt-2 text-sm text-slate-400">
          A mesa ficará "Aguardando Limpeza" para o garçom liberar.
        </p>
      </div>
    </div>
  );
}
