import { useState, useEffect } from 'react';
import {
  Store,
  Save,
} from 'lucide-react';
import { useAppState } from '../../lib/store';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

interface StoreData {
  name: string;
  cnpj: string;
  phone: string;
  address: string;
  city: string;
  pix_key: string;
  pix_merchant_name: string;
  pix_merchant_city: string;
}

const EMPTY_STORE: StoreData = {
  name: '',
  cnpj: '',
  phone: '',
  address: '',
  city: '',
  pix_key: '',
  pix_merchant_name: '',
  pix_merchant_city: '',
};

/**
 * Seção "Dados da Loja & Pix" dentro do painel Admin.
 * Lê e grava diretamente na tabela store_settings do Supabase.
 * Reflete imediatamente no site e no QR Code Pix.
 */
export function StoreDataForm() {
  const [data, setData] = useState<StoreData>(EMPTY_STORE);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const { supabase: supabaseConfig } = useAppState();

  useEffect(() => {
    if (!isSupabaseConfigured || !supabaseConfig.enabled) return;
    loadStoreSettings();
  }, [supabaseConfig.enabled]);

  async function loadStoreSettings() {
    if (!supabase) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb: any = supabase;
    try {
      const { data: rows, error } = await sb
        .from('store_settings')
        .select('*')
        .limit(1);
      if (error) throw error;
      if (rows && rows.length > 0) {
        const row = rows[0];
        setData({
          name: row.name ?? 'Açougue & Fábrica de Espetos',
          cnpj: row.cnpj ?? '',
          phone: row.phone ?? '',
          address: row.address ?? '',
          city: row.city ?? '',
          pix_key: row.pix_key ?? '',
          pix_merchant_name: row.pix_merchant_name ?? 'Açougue & Fábrica de Espetos',
          pix_merchant_city: row.pix_merchant_city ?? 'Sao Paulo',
        });
      }
    } catch {
      // falha silenciosa: mantém estado vazio
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb: any = supabase;
    setSaving(true);
    try {
      const { error } = await sb
        .from('store_settings')
        .upsert({
          id: '00000000-0000-0000-0000-000000000001',
          name: data.name,
          cnpj: data.cnpj,
          phone: data.phone,
          address: data.address,
          city: data.city,
          pix_key: data.pix_key,
          pix_merchant_name: data.pix_merchant_name,
          pix_merchant_city: data.pix_merchant_city,
          updated_at: new Date().toISOString(),
        });
      if (error) throw error;
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // erro ao salvar
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-ops-border bg-ops-surface p-4">
      <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
        <Store size={15} className="text-brand-amber" />
        Dados da Loja & Pix
      </h3>
      <p className="mt-1 text-sm text-slate-400">
        Esses dados refletem imediatamente no site do cliente e no QR Code Pix.
      </p>
      <form onSubmit={handleSave} className="mt-3 space-y-2.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              Nome do Restaurante
            </label>
            <input
              id="store-name"
              value={data.name}
              onChange={(e) => setData({ ...data, name: e.target.value })}
              placeholder="Açougue & Fábrica de Espetos"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              CNPJ
            </label>
            <input
              id="store-cnpj"
              value={data.cnpj}
              onChange={(e) => setData({ ...data, cnpj: e.target.value })}
              placeholder="00.000.000/0001-00"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              Telefone / WhatsApp
            </label>
            <input
              id="store-phone"
              value={data.phone}
              onChange={(e) => setData({ ...data, phone: e.target.value })}
              placeholder="5511999999999"
              inputMode="numeric"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              Endereço
            </label>
            <input
              id="store-address"
              value={data.address}
              onChange={(e) => setData({ ...data, address: e.target.value })}
              placeholder="Av. das Brasas, 1200"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              Cidade / UF
            </label>
            <input
              id="store-city"
              value={data.city}
              onChange={(e) => setData({ ...data, city: e.target.value })}
              placeholder="São Paulo/SP"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              Chave Pix
            </label>
            <input
              id="store-pix-key"
              value={data.pix_key}
              onChange={(e) => setData({ ...data, pix_key: e.target.value })}
              placeholder="email@empresa.com"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              Nome do Recebedor Pix
            </label>
            <input
              id="store-pix-name"
              value={data.pix_merchant_name}
              onChange={(e) => setData({ ...data, pix_merchant_name: e.target.value })}
              placeholder="SUALOJAAQUI"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">
              Cidade Pix
            </label>
            <input
              id="store-pix-city"
              value={data.pix_merchant_city}
              onChange={(e) => setData({ ...data, pix_merchant_city: e.target.value })}
              placeholder="Sao Paulo"
              className="mt-1 w-full rounded-xl border border-ops-border bg-ops-bg px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-brand-royal"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-brand-royal py-2.5 text-sm font-extrabold text-white hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <Save size={13} aria-hidden="true" />
          {saving ? 'Salvando...' : 'Salvar Dados da Loja'}
        </button>
        {saved ? (
          <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-base font-bold text-brand-emerald text-center">
            Dados salvos com sucesso!
          </p>
        ) : null}
      </form>

      <div className="mt-4 rounded-xl bg-black/20 p-3 border border-black/30">
        <p className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
          Chave Pix configurada:{' '}
          <span className={data.pix_key ? 'text-brand-emerald' : 'text-slate-500'}>
            {data.pix_key || 'Não configurada'}
          </span>
        </p>
        {!data.pix_key ? (
          <p className="text-sm text-amber-400">
            Sem chave Pix cadastrada — os clientes verão um aviso para pagar no balcão.
          </p>
        ) : null}
      </div>
    </div>
  );
}
