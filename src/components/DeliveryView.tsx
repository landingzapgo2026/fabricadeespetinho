import { useState } from 'react';
import { z } from 'zod';
import {
  Bike,
  Store,
  ClipboardList,
  ExternalLink,
  Loader2,
  ShoppingBag,
} from 'lucide-react';
import type { Order } from '../lib/types';
import { DELIVERY_FEE } from '../lib/data';
import { actions, useAppState } from '../lib/store';
import { buildWhatsAppMessage, formatBRL, formatTime } from '../lib/utils';
import { MenuAndCart } from './MenuAndCart';

type Mode = 'entrega' | 'retirada';

export function DeliveryView() {
  const [mode, setMode] = useState<Mode>('entrega');
  const { orders } = useAppState();
  const myOrder = orders.find((o) => o.origin === 'delivery');
  const inCart = useAppState().cart.length > 0;

  if (myOrder && myOrder.status !== 'entregue' && !inCart) {
    return <DeliveryTracking order={myOrder} />;
  }

  return (
    <div className="pb-32">
      <div className="mx-auto max-w-7xl px-4 pt-4">
        <div className="flex gap-1 rounded-2xl bg-white border border-client-border p-1 shadow-sm">
          <button
            onClick={() => setMode('entrega')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${
              mode === 'entrega' ? 'bg-brand-red text-white shadow' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Bike size={14} /> Entrega (Delivery)
          </button>
          <button
            onClick={() => setMode('retirada')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${
              mode === 'retirada' ? 'bg-brand-red text-white shadow' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Store size={14} /> Retirada no Balcão
          </button>
        </div>
      </div>

      <MenuAndCart mode="delivery" />

      <DeliveryForm mode={mode} />
    </div>
  );
}

function DeliveryForm({ mode }: { mode: Mode }) {
  const { cart } = useAppState();
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [placed, setPlaced] = useState<Order | null>(null);
  const [formErrors, setFormErrors] = useState<{ name?: string; whatsapp?: string; address?: string }>({});

  const subtotal = cart.reduce((a, c) => a + c.unitPrice * c.qty, 0);
  const fee = 1.99;
  const deliveryFee = mode === 'entrega' ? DELIVERY_FEE : 0;
  const total = subtotal + fee + deliveryFee;

  // Schema de validação com Zod
  const deliverySchema = z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres.'),
    whatsapp: z
      .string()
      .regex(/^(\d{2})(\d{8,9})$/, 'WhatsApp inválido. Use DDD + 8 ou 9 dígitos.'),
    address: z.string().min(10, 'Informe o endereço completo para entrega.'),
  });

  const submit = () => {
    // Limpa erros anteriores
    setFormErrors({});

    const payload = {
      name: name.trim(),
      whatsapp: whatsapp.trim(),
      address: mode === 'entrega' ? address.trim() : '',
    };

    // Validação com Zod
    const result = deliverySchema.safeParse(payload);

    if (!result.success) {
      const fieldErrors: { name?: string; whatsapp?: string; address?: string } = {};
      result.error.issues.forEach((err) => {
        const field = String(err.path[0]) as keyof typeof fieldErrors;
        fieldErrors[field] = err.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    const order = actions.placeOrder('delivery', {
      customerName: result.data.name,
      whatsapp: result.data.whatsapp,
      address: mode === 'entrega' ? result.data.address : undefined,
      deliveryMode: mode,
      deliveryFee,
    });
    if (!order) {
      setFormErrors({});
      return;
    }
    setPlaced(order);
  };

  if (placed) {
    return <DeliverySuccess order={placed} mode={mode} />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-4">
      <div className="rounded-2xl border border-client-border bg-white p-4 shadow-sm">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <ClipboardList size={16} className="text-brand-red" />
          Seus Dados
        </h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-500">Nome completo *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo *"
              className={`rounded-xl border bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-brand-red ${
                formErrors.name ? 'border-brand-red bg-red-50' : 'border-client-border'
              }`}
            />
            {formErrors.name ? (
              <p className="text-sm font-bold text-brand-red">{formErrors.name}</p>
            ) : null}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-500">WhatsApp *</label>
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 13))}
              placeholder="(55) 11 99999-9999 *"
              inputMode="numeric"
              className={`rounded-xl border bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-brand-red ${
                formErrors.whatsapp ? 'border-brand-red bg-red-50' : 'border-client-border'
              }`}
            />
            {formErrors.whatsapp ? (
              <p className="text-sm font-bold text-brand-red">{formErrors.whatsapp}</p>
            ) : null}
          </div>
          {mode === 'entrega' ? (
            <div className="sm:col-span-2 space-y-1">
              <label className="text-sm font-bold text-slate-500">Endereço completo *</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua, nº, bairro, cidade *"
                className={`rounded-xl border bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-brand-red ${
                  formErrors.address ? 'border-brand-red bg-red-50' : 'border-client-border'
                }`}
              />
              {formErrors.address ? (
                <p className="text-sm font-bold text-brand-red">{formErrors.address}</p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-700">{formatBRL(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Taxa de Conveniência Digital</span>
            <span className="font-semibold text-slate-700">{formatBRL(fee)}</span>
          </div>
          {mode === 'entrega' ? (
            <div className="flex justify-between text-slate-500">
              <span>Taxa de Entrega</span>
              <span className="font-semibold text-slate-700">{formatBRL(deliveryFee)}</span>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-client-border pt-1.5">
            <span className="font-bold text-slate-900">Total</span>
            <span className="font-extrabold text-brand-red">{formatBRL(total)}</span>
          </div>
        </div>

        <button
          onClick={submit}
          disabled={!cart.length}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/25 hover:brightness-95 active:scale-95 disabled:opacity-40"
        >
          <ExternalLink size={15} />
          Enviar Pedido e NFC-e no WhatsApp
        </button>
      </div>
    </div>
  );
}

function DeliverySuccess({ order, mode }: { order: Order; mode: Mode }) {
  const msg = buildWhatsAppMessage({
    orderId: order.id,
    items: order.items.map((i) => ({ name: i.name, qty: i.qty, unitPrice: i.unitPrice })),
    subtotal: order.subtotal,
    convenienceFee: order.convenienceFee,
    deliveryFee: order.deliveryFee ?? 0,
    total: order.total,
    mode,
    name: order.customerName ?? '',
    address: order.address ?? '',
  });

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="rounded-3xl border border-client-border bg-white p-6 text-center shadow-xl animate-slide-up">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-emerald/10">
          <ShoppingBag className="h-7 w-7 text-brand-emerald" />
        </div>
        <h3 className="mt-3 text-lg font-extrabold text-slate-900">Pedido {order.id} criado!</h3>
        <p className="mt-1 text-sm text-slate-500">
          Toque abaixo para enviar o comprovante com a NFC-e pelo WhatsApp do Açougue & Fábrica de Espetos.
        </p>

        <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3 text-left text-sm">
          {order.items.map((i) => (
            <div key={i.uid} className="flex justify-between text-slate-600">
              <span>
                {i.qty}x {i.name}
              </span>
              <span className="font-semibold">{formatBRL(i.unitPrice * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-client-border pt-1.5 text-slate-500">
            <span>Taxa de Conveniência Digital</span>
            <span>{formatBRL(order.convenienceFee)}</span>
          </div>
          {mode === 'entrega' ? (
            <div className="flex justify-between text-slate-500">
              <span>Taxa de Entrega</span>
              <span>{formatBRL(order.deliveryFee ?? 0)}</span>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-client-border pt-1.5">
            <span className="font-bold text-slate-900">Total</span>
            <span className="font-extrabold text-brand-red">{formatBRL(order.total)}</span>
          </div>
        </div>

        <a
          href={`https://wa.me/5599999999000?text=${msg}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-sm font-extrabold text-white shadow-lg hover:brightness-95 active:scale-95"
        >
          <ExternalLink size={15} />
          Abrir WhatsApp do Açougue com Pedido + NFC-e
        </a>

        <button
          onClick={() => actions.clearCart()}
          className="mt-2 w-full rounded-xl border border-client-border py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
        >
          Novo Pedido
        </button>
      </div>
    </div>
  );
}

function DeliveryTracking({ order }: { order: Order }) {
  const stages = ['Recebido', 'Em preparo', 'Saiu para entrega', 'Entregue'];
  const idx = Math.min(order.timeline.length - 1, 3);
  const mode = order.deliveryMode ?? 'entrega';

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="rounded-3xl border border-client-border bg-white p-6 shadow-xl animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Pedido {order.id}
            </p>
            <h3 className="text-lg font-extrabold text-slate-900">
              {mode === 'entrega' ? 'Saiu para entrega' : 'Pronto para retirada'}
            </h3>
          </div>
          <Loader2 className="h-5 w-5 animate-spin text-brand-red" />
        </div>

        <div className="mt-6 space-y-0">
          {stages.map((s, i) => {
            const done = i <= idx;
            return (
              <div key={s} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-extrabold ${
                      done ? 'bg-brand-emerald text-white' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {i + 1}
                  </div>
                  {i < stages.length - 1 ? (
                    <div
                      className={`h-10 w-0.5 ${i < idx ? 'bg-brand-emerald' : 'bg-slate-100'}`}
                    />
                  ) : null}
                </div>
                <div className="pb-2">
                  <p className={`text-sm font-bold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                    {s}
                  </p>
                  {done && order.timeline[i] ? (
                    <p className="text-sm text-slate-400">{formatTime(order.timeline[i].at)}</p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 space-y-1 rounded-2xl bg-slate-50 p-3 text-sm">
          {order.items.map((i) => (
            <div key={i.uid} className="flex justify-between text-slate-600">
              <span>
                {i.qty}x {i.name}
              </span>
              <span className="font-semibold">{formatBRL(i.unitPrice * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-client-border pt-1.5">
            <span className="font-bold text-slate-900">Total</span>
            <span className="font-extrabold text-brand-red">{formatBRL(order.total)}</span>
          </div>
        </div>

        <button
          onClick={() => actions.clearCart()}
          className="mt-4 w-full rounded-xl border border-client-border py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
        >
          Fazer Novo Pedido
        </button>
      </div>
    </div>
  );
}
