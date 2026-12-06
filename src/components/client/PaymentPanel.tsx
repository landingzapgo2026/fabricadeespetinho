import { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Loader2,
} from 'lucide-react';
import type { Order, PaymentMethod } from '../../lib/types';
import { formatBRL, generatePixPayload } from '../../lib/utils';
import { actions } from '../../lib/store';
import { supabase } from '../../lib/supabase';

interface PaymentMethodsProps {
  order: Order;
  amount: number;
}

export function PaymentMethods({ order, amount }: PaymentMethodsProps) {
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [storeSettings, setStoreSettings] = useState<{
    pix_key: string | null;
    pix_merchant_name: string | null;
    pix_merchant_city: string | null;
  } | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('store_settings')
      .select('pix_key, pix_merchant_name, pix_merchant_city')
      .maybeSingle()
      .then(({ data }) => {
        if (data) setStoreSettings(data);
      });
  }, []);

  const pixPayload = order.paymentMethod
    ? ''
    : generatePixPayload(order.id, amount, {
        pixKey: storeSettings?.pix_key ?? undefined,
        merchantName: storeSettings?.pix_merchant_name ?? undefined,
        merchantCity: storeSettings?.pix_merchant_city ?? undefined,
      });

  const methods: { id: PaymentMethod; label: string; desc: string }[] = [
    { id: 'pix', label: 'Pix', desc: 'QR Code + Copia e Cola' },
    { id: 'credito', label: 'Cartão de Crédito', desc: 'Recorre na fatura' },
    { id: 'debito', label: 'Cartão de Débito', desc: 'À vista' },
    { id: 'carteira', label: 'Carteira Digital', desc: 'Apple/Google Pay' },
    { id: 'dinheiro', label: 'Solicitar Maquininha', desc: 'Na mesa, em minutos' },
  ];

  const confirm = () => {
    if (!method) return;
    setProcessing(true);
    actions.payOrder(order.id, method, amount);
    setProcessing(false);
  };

  if (processing) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-brand-red" />
        <p className="mt-2 text-sm font-bold text-slate-500">Processando pagamento...</p>
      </div>
    );
  }

  return (
    <>
      <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-400">
        Forma de Pagamento
      </h4>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {methods.map((m) => (
          <button
            key={m.id}
            onClick={() => setMethod(m.id)}
            className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
              method === m.id
                ? 'border-brand-red bg-red-50 shadow-sm'
                : 'border-client-border bg-white hover:border-slate-300'
            }`}
          >
            <p className="text-base font-extrabold text-slate-900">{m.label}</p>
            <p className="text-sm text-slate-400">{m.desc}</p>
          </button>
        ))}
      </div>

      {method === 'pix' ? (
        <div className="mt-3 rounded-xl bg-white border border-client-border p-3 text-center">
          {pixPayload ? (
            <>
              <div className="mx-auto grid w-40 gap-px rounded-lg bg-white p-2" style={{ gridTemplateColumns: 'repeat(21, 1fr)' }}>
                {[...Array(21 * 21)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square bg-slate-900"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(pixPayload).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-base font-bold text-white"
              >
                {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                {copied ? 'Copiado!' : 'Copiar Código Pix'}
              </button>
            </>
          ) : (
            <div className="mt-4 rounded-xl bg-amber-50 p-4">
              <p className="text-base font-bold text-brand-amber">
                Chave Pix não cadastrada na loja. Pague direto no balcão ou solicite a maquininha ao garçom.
              </p>
            </div>
          )}
        </div>
      ) : null}

      {method === 'dinheiro' ? (
        <p className="mt-3 rounded-xl bg-amber-50 border border-amber-100 p-3 text-base font-semibold text-brand-amber">
          O garçom levará a maquininha até a mesa. Valor a cobrar: {formatBRL(amount)}
        </p>
      ) : null}

      <button
        onClick={confirm}
        disabled={!method}
        className="mt-3 w-full rounded-xl bg-brand-emerald py-3 text-sm font-bold text-white shadow-lg shadow-brand-emerald/25 hover:bg-emerald-700 active:scale-95 disabled:opacity-40"
      >
        {method === 'pix' ? 'Já fiz o Pix' : 'Confirmar Pagamento de ' + formatBRL(amount)}
      </button>
    </>
  );
}

interface CheckoutPanelProps {
  order: Order;
}

export function CheckoutPanel({ order }: CheckoutPanelProps) {
  const [screen, setScreen] = useState<'split' | 'pay'>('split');
  const [splitMode, setSplitMode] = useState<'equal' | 'items'>('equal');
  const [people, setPeople] = useState(2);
  const [selected, setSelected] = useState<string[]>([]);

  const subtotal = order.subtotal;
  const fee = order.convenienceFee;
  const splitTotal = subtotal + fee;
  const equalShare = Math.ceil((splitTotal / people) * 100) / 100;
  const selectedSubtotal = order.items
    .filter((i) => selected.includes(i.uid))
    .reduce((a, c) => a + c.unitPrice * c.qty, 0);
  const selectedTotal = selectedSubtotal > 0 ? selectedSubtotal + fee : 0;

  const amount = splitMode === 'equal' ? equalShare : selectedTotal;

  return (
    <div className="mt-4 rounded-2xl bg-slate-50 p-3">
      {screen === 'split' ? (
        <>
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-400">
            Divisão de Conta
          </h4>
          <div className="mt-2 flex gap-1.5">
            {(
              [
                ['equal', `Dividir em ${people}`],
                ['items', 'Itens individuais'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setSplitMode(id)}
                className={`flex-1 rounded-lg border px-2 py-2 text-base font-bold transition-all ${
                  splitMode === id
                    ? 'border-brand-red bg-red-50 text-brand-red'
                    : 'border-client-border bg-white text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {splitMode === 'equal' ? (
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                onClick={() => setPeople((p) => Math.max(1, p - 1))}
                className="h-8 w-8 rounded-lg border border-client-border bg-white font-bold text-slate-600"
                aria-label="Diminuir número de pessoas"
              >
                −
              </button>
              <span className="text-sm font-extrabold text-slate-900">
                {people} pessoa(s)
              </span>
              <button
                onClick={() => setPeople((p) => Math.min(12, p + 1))}
                className="h-8 w-8 rounded-lg border border-client-border bg-white font-bold text-slate-600"
                aria-label="Aumentar número de pessoas"
              >
                +
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-1.5">
              {order.items.map((i) => {
                const on = selected.includes(i.uid);
                return (
                  <button
                    key={i.uid}
                    onClick={() =>
                      setSelected((p) =>
                        on ? p.filter((s) => s !== i.uid) : [...p, i.uid],
                      )
                    }
                    aria-pressed={on}
                    className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-base font-semibold transition-all ${
                      on ? 'border-brand-emerald bg-emerald-50' : 'border-client-border bg-white'
                    }`}
                  >
                    <span className="text-slate-700">
                      {i.qty}x {i.name}
                    </span>
                    {on ? <Check size={12} aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between rounded-xl bg-white border border-client-border px-3 py-2">
            <span className="text-base font-semibold text-slate-500">A pagar agora</span>
            <span className="text-base font-extrabold text-brand-red">{formatBRL(amount)}</span>
          </div>

          <button
            onClick={() => setScreen('pay')}
            disabled={amount <= 0}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 hover:bg-brand-redDark active:scale-95 disabled:opacity-40"
          >
            Ir para Pagamento <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      ) : (
        <PaymentMethods order={order} amount={amount} />
      )}
    </div>
  );
}
