import { useMemo } from 'react';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Coins,
  Camera,
  Trash2,
  AlertTriangle,
  Clock3,
} from 'lucide-react';
import { actions, useAppState } from '../lib/store';
import { formatBRL } from '../lib/utils';
import { StoreDataForm } from './admin/StoreDataForm';

export function AdminView() {
  const { orders, menu } = useAppState();

  const paid = orders.filter((o) => o.status === 'pago' || o.status === 'aguardando_avaliacao');
  const pendingCancels = orders.filter((o) => o.status === 'cancelamento_solicitado');
  const awaitingPix = orders.filter((o) => o.payment_status === 'awaiting_confirmation');
  const gross = paid.reduce((a, o) => a + (o.paidAmount ?? o.total), 0);
  const ticket = paid.length ? gross / paid.length : 0;
  const feeRevenue = paid.reduce((a, o) => a + o.convenienceFee, 0);

  const byMethod = useMemo(() => {
    const m: Record<string, { count: number; total: number }> = {};
    paid.forEach((o) => {
      const k = o.paymentMethod ?? 'pix';
      m[k] = m[k] ?? { count: 0, total: 0 };
      m[k].count++;
      m[k].total += o.paidAmount ?? o.total;
    });
    return m;
  }, [paid]);

  const methodLabels: Record<string, string> = {
    pix: 'Pix',
    credito: 'Crédito',
    debito: 'Débito',
    dinheiro: 'Dinheiro/Maquininha',
    carteira: 'Carteira Digital',
  };

  const maxTotal = Math.max(1, ...Object.values(byMethod).map((v) => v.total));

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-4">
      {pendingCancels.length ? (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-amber-400">
            <AlertTriangle size={15} />
            {pendingCancels.length} cancelamento(s) em aberto para análise do caixa
          </h3>
          <div className="mt-2 space-y-2">
            {pendingCancels.map((o) => (
              <div key={o.id} className="rounded-xl bg-ops-bg p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-extrabold text-white">
                    {o.id} · {o.origin === 'mesa' ? `Mesa ${o.table}` : 'Delivery'}
                  </p>
                  <p className="text-base font-bold text-slate-400">{formatBRL(o.total)}</p>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {o.items.length} item(ns) ·{' '}
                  {o.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                </p>
                <p className="mt-1.5 rounded-lg bg-black/20 px-2.5 py-1.5 text-base text-slate-300">
                  Motivo do cliente: {o.cancellationReason || 'não informado'}
                </p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    onClick={() => actions.approveCancellation(o.id)}
                    className="flex-1 rounded-lg bg-brand-emerald px-3 py-2 text-base font-bold text-white hover:bg-emerald-700"
                  >
                    Liberar Cliente (sem consumo)
                  </button>
                  <button
                    onClick={() => actions.rejectCancellation(o.id)}
                    className="flex-1 rounded-lg bg-brand-red px-3 py-2 text-base font-bold text-white hover:bg-brand-redDark"
                  >
                    Recusar e Cobrar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {awaitingPix.length ? (
        <div className="rounded-2xl border border-brand-amber/40 bg-amber-500/10 p-4">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-amber-400">
            <Clock3 size={15} />
            {awaitingPix.length} pagamento(s) Pix aguardando confirmação
          </h3>
          <div className="mt-2 space-y-2">
            {awaitingPix.map((o) => (
              <div key={o.id} className="rounded-xl bg-ops-bg p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-extrabold text-white">
                    {o.id} · {o.origin === 'mesa' ? `Mesa ${o.table}` : 'Delivery'}
                  </p>
                  <p className="text-base font-bold text-slate-400">{formatBRL(o.total)}</p>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {(o.paymentMethod || 'pix')} · {o.items.length} item(ns) ·
                  {o.customerName ? `Cliente: ${o.customerName}` : ''}
                </p>
                <button
                  onClick={() => actions.confirmPix(o.id)}
                  className="mt-2 w-full rounded-lg bg-brand-emerald px-3 py-2 text-base font-bold text-white hover:bg-emerald-700"
                >
                  Confirmar Pix Recebido
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard
          icon={DollarSign}
          label="Faturamento Bruto"
          value={formatBRL(gross)}
          tone="text-brand-emerald"
        />
        <KpiCard icon={ShoppingBag} label="Total de Pedidos" value={String(paid.length)} tone="text-brand-royal" />
        <KpiCard icon={TrendingUp} label="Ticket Médio" value={formatBRL(ticket)} tone="text-brand-amber" />
      </div>

      <div className="rounded-2xl border border-ops-border bg-ops-surface p-4">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
          <Coins size={15} className="text-brand-amber" />
          Receita Digital — Taxa de Conveniência
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-amber-500/10 p-3">
            <p className="text-sm font-bold uppercase tracking-wider text-amber-400">
              Faturamento acumulado
            </p>
            <p className="text-2xl font-extrabold text-amber-400">{formatBRL(feeRevenue)}</p>
          </div>
          <div className="rounded-xl bg-amber-500/10 p-3">
            <p className="text-sm font-bold uppercase tracking-wider text-amber-400">
              Pedidos taxados
            </p>
            <p className="text-2xl font-extrabold text-amber-400">{paid.length}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-ops-border bg-ops-surface p-4">
        <h3 className="text-sm font-extrabold text-white">Entradas por Método de Pagamento</h3>
        {Object.keys(byMethod).length ? (
          <div className="mt-3 space-y-2">
            {Object.entries(byMethod).map(([k, v]) => (
              <div key={k}>
                <div className="flex justify-between text-base font-bold">
                  <span className="text-slate-300">
                    {methodLabels[k]} <span className="text-slate-500">({v.count})</span>
                  </span>
                  <span className="text-white">{formatBRL(v.total)}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-black/30">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-red to-brand-amber transition-all"
                    style={{ width: `${(v.total / maxTotal) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-base text-slate-500">Nenhum pagamento recebido ainda.</p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <StoreDataForm />

        <button
          onClick={() => {
            // Scanner de cardápio será reativado em breve
          }}
          className="flex items-center gap-3 rounded-2xl border border-brand-amber/40 bg-amber-500/10 p-4 text-left transition-all hover:bg-amber-500/20 opacity-50 pointer-events-none"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-amber opacity-50">
            <Camera size={20} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-white opacity-50">Scanner de Cardápio</p>
            <p className="text-base text-slate-400 opacity-50">Em breve: upload para Supabase Storage</p>
          </div>
        </button>
      </div>

      <div className="rounded-2xl border border-ops-border bg-ops-surface p-4">
        <h3 className="text-sm font-extrabold text-white">
          Cardápio Cadastrado <span className="text-slate-500">({menu.length} itens)</span>
        </h3>
        <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto">
          {menu.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-3 rounded-xl bg-black/20 px-3 py-2"
            >
              <img src={m.image} alt={m.name} className="h-9 w-9 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-bold text-white">{m.name}</p>
                <p className="text-sm text-slate-400">
                  {m.category} · {formatBRL(m.price)}
                </p>
              </div>
              <button
                onClick={() => actions.removeMenuItem(m.id)}
                aria-label={`Remover ${m.name} do cardápio`}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/20 hover:text-red-400"
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof DollarSign;
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-ops-border bg-ops-surface p-4">
      <div className="flex items-center gap-2">
        <Icon size={16} className={tone} />
        <p className="text-sm font-bold uppercase tracking-wider text-slate-400">{label}</p>
      </div>
      <p className={`mt-1.5 text-2xl font-extrabold ${tone}`}>{value}</p>
    </div>
  );
}
