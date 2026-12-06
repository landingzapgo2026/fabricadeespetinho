import { useState } from 'react';
import { Clock3, Flame, Minus, Plus, Check, Loader2 } from 'lucide-react';
import type { CartItem, MenuItem } from '../lib/types';
import { formatBRL, uid } from '../lib/utils';
import { actions, useAppState } from '../lib/store';
import { MenuImage } from './MenuImage';

interface Props {
  mode: 'mesa' | 'delivery';
}

export function MenuAndCart({ mode }: Props) {
  const { menu, cart, cartSelectedItemId } = useAppState();
  const [category, setCategory] = useState('Combos Família');
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);

  const categories = Array.from(new Set(menu.map((m) => m.category)));
  const items = menu.filter((m) => m.category === category);

  const cartTotal = cart.reduce((a, c) => a + c.unitPrice * c.qty, 0);
  const cartCount = cart.reduce((a, c) => a + c.qty, 0);

  const addDirect = (item: MenuItem) => {
    if (item.isCombo) {
      setCustomizing(item);
      return;
    }
    const ci: CartItem = {
      uid: uid(),
      itemId: item.id,
      name: item.name,
      unitPrice: item.price,
      qty: 1,
      image: item.image,
      sector: item.sector,
      drinkTiming: item.category === 'Bebidas' ? 'junto' : undefined,
    };
    actions.addToCart(ci);
  };

  return (
    <>
      <div className="sticky top-0 z-30 bg-client-bg/95 backdrop-blur border-b border-client-border">
        <div className="mx-auto max-w-7xl px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-bold transition-all ${
                category === c
                  ? 'bg-brand-red text-white shadow-md shadow-brand-red/30'
                  : 'bg-white text-slate-600 border border-client-border hover:border-brand-red/40'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-client-border bg-client-surface shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5 animate-fade-in"
            >
              <div className="relative h-40 overflow-hidden sm:h-44">
                <MenuImage item={item} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {item.serves ? (
                  <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-brand-amber px-2 py-0.5 text-sm font-bold text-white shadow">
                    <Flame size={10} /> Serve {item.serves}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-3">
                <h3 className="text-sm font-bold leading-snug text-slate-900">{item.name}</h3>
                <p className="line-clamp-2 text-base leading-relaxed text-slate-500">
                  {item.description}
                </p>
                <div className="mt-auto flex items-end justify-between pt-2">
                  <span className="text-base font-extrabold text-brand-red">
                    {formatBRL(item.price)}
                  </span>
                  <button
                    onClick={() => addDirect(item)}
                    className="flex h-9 items-center gap-1 rounded-xl bg-brand-red px-3 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition-all hover:bg-brand-redDark active:scale-95"
                  >
                    <Plus size={14} /> Adicionar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {customizing ? (
        <CustomizeModal
          item={customizing}
          onClose={() => setCustomizing(null)}
        />
      ) : null}

      {cartCount > 0 && (
        <CartBar
          count={cartCount}
          total={cartTotal}
          onOpen={() => actions.setCartSelectedItemId('__open__')}
          open={cartSelectedItemId === '__open__'}
          mode={mode}
        />
      )}
    </>
  );
}

function CustomizeModal({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const [selected, setSelected] = useState<string[]>(item.defaultSides ?? []);
  const options = item.sideOptions ?? [];

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
  };

  const extras = options.filter((o) => selected.includes(o.id)).reduce((a, o) => a + o.extra, 0);
  const finalPrice = item.price + extras;

  const confirm = () => {
    const sides = options
      .filter((o) => selected.includes(o.id))
      .map((o) => ({ sideId: o.id, name: o.name, extra: o.extra }));
    const ci: CartItem = {
      uid: uid(),
      itemId: item.id,
      name: item.name,
      unitPrice: finalPrice,
      qty: 1,
      image: item.image,
      sector: item.sector,
      sides,
    };
    actions.addToCart(ci);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <img src={item.image} alt={item.name} className="h-40 w-full rounded-2xl object-cover" />
        <h3 className="mt-3 text-lg font-extrabold text-slate-900">{item.name}</h3>
        <p className="text-sm text-slate-500">{item.description}</p>

        <p className="mt-4 text-sm font-bold text-slate-700">
          Escolha 2 guarnições <span className="text-slate-400 font-medium">(toque para trocar)</span>
        </p>
        <div className="mt-2 space-y-1.5">
          {options.map((o) => {
            const on = selected.includes(o.id);
            return (
              <button
                key={o.id}
                onClick={() => toggle(o.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                  on
                    ? 'border-brand-emerald bg-emerald-50 text-slate-900'
                    : 'border-client-border bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      on ? 'border-brand-emerald bg-brand-emerald text-white' : 'border-slate-300'
                    }`}
                  >
                    {on ? <Check size={10} strokeWidth={3} /> : null}
                  </span>
                  {o.name}
                </span>
                {o.extra > 0 ? (
                  <span className="text-brand-amber">+{formatBRL(o.extra)}</span>
                ) : (
                  <span className="text-slate-400">incluso</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
          <span className="text-sm font-semibold text-slate-500">Total do combo</span>
          <span className="text-lg font-extrabold text-brand-red">{formatBRL(finalPrice)}</span>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-client-border py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            onClick={confirm}
            disabled={selected.length !== 2}
            className="flex-1 rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition-all hover:bg-brand-redDark active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Adicionar ao Carrinho
          </button>
        </div>
      </div>
    </div>
  );
}

function CartBar({
  count,
  total,
  onOpen,
  open,
  mode,
}: {
  count: number;
  total: number;
  onOpen: () => void;
  open: boolean;
  mode: 'mesa' | 'delivery';
}) {
  return (
    <>
      <div className="fixed bottom-16 left-0 right-0 z-40 px-4 sm:px-6 pointer-events-none">
        <button
          onClick={onOpen}
          className="pointer-events-auto mx-auto flex w-full max-w-lg items-center justify-between rounded-2xl bg-brand-red px-5 py-3.5 text-white shadow-2xl shadow-brand-red/40 transition-all hover:bg-brand-redDark animate-slide-up"
        >
          <span className="flex items-center gap-2 text-sm font-bold">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm">
              {count}
            </span>
            Ver Carrinho
          </span>
          <span className="text-sm font-extrabold">{formatBRL(total)}</span>
        </button>
      </div>
      {open ? <CartDrawer mode={mode} onClose={() => actions.setCartSelectedItemId(null)} /> : null}
    </>
  );
}

function CartDrawer({ mode, onClose }: { mode: 'mesa' | 'delivery'; onClose: () => void }) {
  const { cart } = useAppState();
  const [sending, setSending] = useState(false);
  const subtotal = cart.reduce((a, c) => a + c.unitPrice * c.qty, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
      <div
        className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-client-border px-4 py-3">
          <h3 className="text-base font-extrabold text-slate-900">Seu Carrinho</h3>
          <button onClick={onClose} className="text-sm font-bold text-slate-500 hover:text-slate-800">
            Fechar
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {cart.map((c) => (
            <div key={c.uid} className="flex gap-3 rounded-xl border border-client-border p-2.5">
              <img src={c.image} alt={c.name} className="h-14 w-14 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{c.name}</p>
                {c.sides?.length ? (
                  <p className="truncate text-sm text-slate-500">
                    {c.sides.map((s) => s.name).join(' + ')}
                  </p>
                ) : null}
                {c.drinkTiming ? (
                  <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-sm font-bold text-brand-amber">
                    <Clock3 size={9} />
                    {c.drinkTiming === 'antes' ? 'Trazer antes' : 'Junto com a comida'}
                  </p>
                ) : null}
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-brand-red">
                    {formatBRL(c.unitPrice * c.qty)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        if (c.qty > 1) {
                          actions.removeFromCart(c.uid);
                          actions.addToCart({ ...c, qty: c.qty - 1 });
                        } else {
                          actions.removeFromCart(c.uid);
                        }
                      }}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-client-border text-slate-500 hover:bg-slate-50"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="w-4 text-center text-sm font-bold">{c.qty}</span>
                    <button
                      onClick={() => actions.addToCart({ ...c, uid: uid(), qty: 1 })}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-red text-white"
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {!cart.length ? (
            <p className="py-10 text-center text-sm text-slate-400">Carrinho vazio</p>
          ) : null}
        </div>

        <div className="border-t border-client-border px-4 py-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-500">Subtotal</span>
            <span className="font-extrabold text-slate-900">{formatBRL(subtotal)}</span>
          </div>
          <button
            onClick={() => {
              if (mode !== 'mesa') {
                onClose();
                return;
              }
              setSending(true);
              setTimeout(() => {
                actions.placeOrder('mesa', { paidAmount: null });
                actions.setCartSelectedItemId(null);
                setSending(false);
              }, 700);
            }}
            disabled={sending}
            className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 hover:bg-brand-redDark active:scale-95 disabled:opacity-60"
          >
            {sending ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Enviando para a cozinha...
              </>
            ) : mode === 'mesa' ? (
              'Enviar Pedido para a Cozinha'
            ) : (
              'Continuar'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
