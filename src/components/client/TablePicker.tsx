import { useState } from 'react';
import { QrCode } from 'lucide-react';
import type { Profile } from '../../lib/types';
import { actions } from '../../lib/store';

interface Props {
  activeTable: string | null;
  profile: Profile;
}

export function TablePicker({ activeTable }: Props) {
  const [table, setTable] = useState('');

  if (activeTable) return null;

  const enter = () => {
    const t = table.trim().padStart(2, '0');
    if (t) actions.setActiveTable(t);
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-3xl border border-client-border bg-white p-6 text-center shadow-xl animate-slide-up">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-red/10">
          <QrCode className="h-7 w-7 text-brand-red" />
        </div>
        <h2 className="mt-3 text-lg font-extrabold text-slate-900">Bem-vindo ao Açougue & Fábrica de Espetos</h2>
        <p className="mt-1 text-sm text-slate-500">
          Escaneie o QR Code da mesa ou informe o número para começar
        </p>
        <label className="block mt-4 text-sm font-bold uppercase tracking-wider text-slate-400">
          Número da mesa
        </label>
        <input
          id="table-number"
          value={table}
          onChange={(e) => setTable(e.target.value.replace(/\D/g, '').slice(0, 2))}
          placeholder="ex: 04"
          inputMode="numeric"
          className="mt-1 w-full rounded-xl border border-client-border bg-slate-50 px-4 py-3 text-center text-lg font-extrabold tracking-widest text-slate-900 outline-none focus:border-brand-red"
        />
        <button
          onClick={enter}
          disabled={!table}
          className="mt-3 w-full rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 hover:bg-brand-redDark active:scale-95 disabled:opacity-40"
        >
          Entrar na Mesa
        </button>
      </div>
    </div>
  );
}
