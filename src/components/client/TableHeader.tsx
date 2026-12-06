import { formatBRL } from '../../lib/utils';
import { CONVENIENCE_FEE } from '../../lib/data';

interface Props {
  table: string;
}

export function TableHeader({ table }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 pb-2">
      <div className="flex items-center justify-between rounded-2xl bg-white border border-client-border px-4 py-3 shadow-sm">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-slate-400">Mesa</p>
          <p className="text-2xl font-extrabold text-slate-900">{table}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400">Taxa digital fixa por pedido</p>
          <p className="text-sm font-extrabold text-brand-amber">{formatBRL(CONVENIENCE_FEE)}</p>
        </div>
      </div>
    </div>
  );
}
