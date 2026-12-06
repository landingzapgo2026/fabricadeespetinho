export type Profile = 'cliente' | 'delivery' | 'garcom' | 'cozinha' | 'admin';

export type TableStatus = 'livre' | 'ocupada' | 'chamando' | 'limpeza';

export type OrderOrigin = 'mesa' | 'delivery';

export type OrderStatus =
  | 'recebido'
  | 'brasa'
  | 'caminho'
  | 'entregue'
  | 'pago'
  | 'aguardando_avaliacao'
  | 'cancelamento_solicitado'
  | 'cancelado';

export type PaymentMethod = 'pix' | 'credito' | 'debito' | 'dinheiro' | 'carteira';

export type PaymentStatus = 'pending' | 'awaiting_confirmation' | 'paid';

export type DrinkTiming = 'antes' | 'junto';

export type Sector = 'acougue' | 'espeteria' | 'copa';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  sector: Sector;
  isCombo?: boolean;
  sideOptions?: { id: string; name: string; extra: number }[];
  defaultSides?: string[];
  serves?: number;
}

export interface CartSideSelection {
  sideId: string;
  name: string;
  extra: number;
}

export interface CartItem {
  uid: string;
  itemId: string;
  name: string;
  unitPrice: number;
  qty: number;
  image: string;
  sector: Sector;
  sides?: CartSideSelection[];
  drinkTiming?: DrinkTiming;
  note?: string;
}

export interface OrderTimelineEvent {
  label: string;
  at: string;
}

export interface Order {
  id: string;
  origin: OrderOrigin;
  table?: string;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  convenienceFee: number;
  total: number;
  customerName?: string;
  whatsapp?: string;
  address?: string;
  deliveryMode?: 'entrega' | 'retirada';
  deliveryFee?: number;
  paymentMethod?: PaymentMethod | null;
  payment_status?: PaymentStatus;
  paidAmount?: number | null;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  rating?: number | null;
  ratingFeedback?: string | null;
  cancellationReason?: string | null;
  sectorDone: Record<Sector, boolean>;
  paidByItems?: boolean;
}

export interface WaiterCall {
  id: string;
  table: string;
  at: string;
  resolved: boolean;
}

export interface TablesState {
  [tableNumber: string]: {
    status: TableStatus;
    lastChange: string;
    orderId?: string;
  };
}

export interface RatingRecord {
  id: string;
  table?: string;
  orderId: string;
  stars: number;
  feedback: string;
  at: string;
}

export interface SupabaseConfig {
  enabled: boolean;
  url: string;
  anonKey: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role?: string;
}
