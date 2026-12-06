import { Flame, UtensilsCrossed, QrCode, Bike, UserCog, ChefHat, ShieldCheck } from 'lucide-react';
import type { Profile } from '../lib/types';

interface Props {
  profile: Profile;
  onProfileChange: (p: Profile) => void;
}

const PROFILES: { id: Profile; label: string; icon: typeof Flame }[] = [
  { id: 'cliente', label: 'Meu Pedido (Delivery)', icon: QrCode },
  { id: 'delivery', label: 'Entrega / Motoboy', icon: Bike },
  { id: 'garcom', label: 'Salão & Atendimento', icon: UserCog },
  { id: 'cozinha', label: 'Cozinha / Espeteria', icon: ChefHat },
  { id: 'admin', label: 'Admin & PDV', icon: ShieldCheck },
];

export function ProfileSwitcher({ profile, onProfileChange }: Props) {
  return (
    <div className="bg-ops-bg text-white">
      <div className="mx-auto max-w-7xl px-3 py-1.5 flex gap-1 overflow-x-auto no-scrollbar">
        {PROFILES.map((p) => {
          const Icon = p.icon;
          const active = profile === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onProfileChange(p.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-base font-semibold transition-all ${
                active
                  ? 'bg-brand-red text-white shadow'
                  : 'text-slate-300 hover:bg-ops-surface hover:text-white'
              }`}
            >
              <Icon size={12} />
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Header({ title, subtitle }: { title?: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red shadow-lg shadow-brand-red/30">
        <Flame className="h-5 w-5 text-white" />
      </div>
      <div>
        <p className="text-sm font-extrabold tracking-tight text-slate-900">
          {title ?? 'Açougue & Fábrica de Espetos'}
        </p>
        <p className="text-base text-slate-500">
          {subtitle ?? 'Carnes Nobres · Espetos · Delivery'}
        </p>
      </div>
      <UtensilsCrossed className="ml-auto h-4 w-4 text-slate-300" />
    </div>
  );
}
