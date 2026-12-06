import { useState } from 'react';
import { Camera, ClipboardPaste, Loader2, Plus } from 'lucide-react';
import type { MenuItem } from '../../lib/types';
import { uid } from '../../lib/utils';
import { MENU } from '../../lib/data';
import { actions } from '../../lib/store';

interface Props {
  onClose: () => void;
}

const CATEGORIES = ['Espetos da Casa', 'Carnes & Cortes', 'Guarnições', 'Bebidas'];
const SECTORS = ['espeteria', 'acougue', 'copa'] as const;

export function ScannerModal({ onClose }: Props) {
  const [tab, setTab] = useState<'foto' | 'texto'>('foto');
  const [text, setText] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<{ name: string; price: number }[]>([]);

  const extractFromText = (raw: string) => {
    const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
    const result: { name: string; price: number }[] = [];
    lines.forEach((l) => {
      const priceMatch = l.match(/R?\$?\s*(\d{1,4}[.,]\d{2})/);
      let name = l.replace(/R?\$?\s*\d{1,4}[.,]\d{2}/, '').replace(/[.\-–—•]+$/, '').trim();
      if (!name && !priceMatch) return;
      if (!name) name = l;
      const price = priceMatch ? parseFloat(priceMatch[1].replace(',', '.')) : 0;
      if (name.length > 2) result.push({ name, price });
    });
    return result;
  };

  const runExtraction = (source: 'foto' | 'texto', raw?: string) => {
    setExtracting(true);
    setTimeout(() => {
      const base =
        source === 'texto' && raw
          ? extractFromText(raw)
          : [
              { name: 'Galeto na Brasa Especial', price: 84.9 },
              { name: 'Picanha na Tábua 500g', price: 149.9 },
              { name: 'Pirão da Casa', price: 16.9 },
              { name: 'Refri Zero Lata', price: 7.9 },
            ];
      setExtracted(base);
      setExtracting(false);
    }, 1500);
  };

  const confirmImport = () => {
    extracted.forEach((e, idx) => {
      const item: MenuItem = {
        id: `scan-${uid()}`,
        name: e.name,
        description: 'Item importado via Scanner de Cardápio.',
        price: e.price,
        category: CATEGORIES[idx % CATEGORIES.length],
        image: MENU[idx % MENU.length].image,
        sector: SECTORS[idx % SECTORS.length],
      };
      actions.addMenuItem(item);
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-ops-surface border border-ops-border p-5 shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white">Scanner de Cardápio</h3>
          <button onClick={onClose} className="text-sm font-bold text-slate-400 hover:text-white">
            Fechar
          </button>
        </div>
        <div className="flex gap-1.5">
          {(
            [
              ['foto', 'Foto do Cardápio', Camera],
              ['texto', 'Colar Texto', ClipboardPaste],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${
                tab === id ? 'bg-brand-amber text-white' : 'bg-ops-bg text-slate-400'
              }`}
            >
              <Icon size={13} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        {tab === 'foto' ? (
          <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ops-border bg-ops-bg py-8 text-center transition-colors hover:border-brand-amber">
            <Camera size={26} className="text-slate-500" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-slate-300">
              {photoName || 'Enviar foto do cardápio físico'}
            </p>
            <p className="mt-0.5 text-sm text-slate-500">JPG ou PNG, até 10MB</p>
            <input
              id="scanner-photo"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setPhotoName(f.name);
                  runExtraction('foto');
                }
              }}
            />
          </label>
        ) : (
          <>
            <label className="block mt-3 text-sm font-bold text-slate-400">
              Texto do Cardápio
            </label>
            <textarea
              id="scanner-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder="Cole o texto do cardápio, um item por linha:\nGaleto na Brasa R$ 79,90\nBaião de Dois R$ 32,90"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-brand-amber"
            />
            <button
              onClick={() => runExtraction('texto', text)}
              disabled={!text.trim()}
              className="mt-2 w-full rounded-xl bg-brand-amber py-2.5 text-sm font-bold text-white disabled:opacity-40"
            >
              Extrair Itens do Texto
            </button>
          </>
        )}
        {extracting ? (
          <div className="mt-4 flex items-center justify-center gap-2 py-4 text-sm font-bold text-slate-400">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Extraindo itens...
          </div>
        ) : null}
        {extracted.length ? (
          <>
            <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto">
              {extracted.map((e, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2 text-sm"
                >
                  <input
                    value={e.name}
                    onChange={(ev) => {
                      const c = [...extracted];
                      c[i] = { ...e, name: ev.target.value };
                      setExtracted(c);
                    }}
                    className="flex-1 bg-transparent font-bold text-white outline-none"
                  />
                  <input
                    value={e.price.toFixed(2)}
                    onChange={(ev) => {
                      const c = [...extracted];
                      c[i] = { ...e, price: parseFloat(ev.target.value) || 0 };
                      setExtracted(c);
                    }}
                    inputMode="decimal"
                    className="w-20 bg-transparent text-right font-bold text-brand-amber outline-none"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={confirmImport}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-emerald py-3 text-sm font-extrabold text-white hover:bg-emerald-700"
            >
              <Plus size={13} aria-hidden="true" /> Cadastrar {extracted.length} itens no Cardápio
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
