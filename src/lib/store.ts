import { useSyncExternalStore } from 'react';
import type {
  CartItem,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Profile,
  RatingRecord,
  Sector,
  SupabaseConfig,
  TablesState,
  WaiterCall,
  AuthUser,
} from './types';
import { INITIAL_TABLES, MENU } from './data';
import { supabase, isSupabaseConfigured } from './supabase';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supabaseClient: any = isSupabaseConfigured ? supabase : null;

const KEY = 'sualojaaqui_state_v1';

export interface AppState {
  profile: Profile;
  menu: MenuItem[];
  orders: Order[];
  tables: TablesState;
  waiterCalls: WaiterCall[];
  ratings: RatingRecord[];
  activeTable: string | null;
  cart: CartItem[];
  cartSelectedItemId: string | null;
  supabase: SupabaseConfig;
  authUser: AuthUser | null;
  supabaseReady: boolean;
}

function initialTables(): TablesState {
  const t: TablesState = {};
  INITIAL_TABLES.forEach((n) => {
    t[n] = {
      status: 'livre',
      lastChange: new Date().toISOString(),
    };
  });
  return t;
}

function seedOrders(): Order[] {
  return [];
}

export function defaultState(): AppState {
  return {
    profile: 'cliente',
    menu: MENU,
    orders: seedOrders(),
    tables: initialTables(),
    waiterCalls: [],
    ratings: [],
    activeTable: null,
    cart: [],
    cartSelectedItemId: null,
    supabase: { enabled: false, url: '', anonKey: '' },
    authUser: null,
    supabaseReady: false,
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      const def = defaultState();
      return {
        ...def,
        ...parsed,
        menu: parsed.menu?.length ? parsed.menu : def.menu,
        tables: parsed.tables && Object.keys(parsed.tables).length ? parsed.tables : def.tables,
      };
    }
  } catch {
    // corrupted state: reset
  }
  return defaultState();
}

let state: AppState = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked
  }
}

function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  const p = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...p };
  persist();
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
      try {
        state = JSON.parse(e.newValue);
        listeners.forEach((l) => l());
      } catch {
        // ignore malformed cross-tab data
      }
    }
  });
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function getState() {
  return state;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

/* ========================================================================
   SUPABASE AUTH
   ======================================================================== */

/**
 * Retorna o usuário autenticado armazenado no sessionStorage do Supabase
 * (disponível apenas no cliente após login).
 */
export function getAuthUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem('sb-auth-token');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data?.user) {
      return {
        id: data.user.id,
        email: data.user.email,
        role: data.user.user_metadata?.role ?? undefined,
      };
    }
  } catch {
    // ignore malformed data
  }
  return null;
}

/**
 * Realiza login com email/senha via Supabase Auth.
 * Retorna { user, error }.
 */
export async function signInWithPassword(
  email: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null }> {
  if (!supabaseClient) {
    return { user: null, error: 'Supabase não configurado.' };
  }
  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: 'Usuário não encontrado.' };
    return {
      user: {
        id: data.user.id,
        email: data.user.email,
        role: (data.user.user_metadata?.role as string) ?? undefined,
      },
      error: null,
    };
  } catch (err) {
    return { user: null, error: err instanceof Error ? err.message : 'Erro ao fazer login.' };
  }
}

/**
 * Faz logout do Supabase Auth.
 */
export async function signOut(): Promise<void> {
  if (supabaseClient) {
    try {
      await supabaseClient.auth.signOut();
    } catch {
      // ignore errors
    }
  }
}

/* ========================================================================
   SUPABASE — Sincronização e Realtime
   ======================================================================== */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbOrderToOrder(db: any): Order {
  return {
    id: db.id,
    origin: (db.order_type === 'delivery' ? 'delivery' : 'mesa') as Order['origin'],
    table: db.table_number ?? undefined,
    status: (db.status ?? 'recebido') as OrderStatus,
    items: Array.isArray(db.items) ? db.items : [],
    subtotal: db.total,
    convenienceFee: 0,
    total: db.total,
    customerName: db.customer_name ?? undefined,
    whatsapp: db.customer_phone ?? undefined,
    address: db.customer_address ?? undefined,
    paymentMethod: (db.payment_method ?? null) as PaymentMethod | null,
    payment_status: (db.payment_status ?? 'pending') as PaymentStatus,
    paidAmount: db.payment_status === 'paid' ? db.total : null,
    timeline: [
      { label: 'Recebido', at: db.created_at },
      ...(db.payment_status === 'paid' ? [{ label: 'Pago', at: db.updated_at }] : []),
    ],
    createdAt: db.created_at,
    sectorDone: { acougue: false, espeteria: false, copa: false },
    rating: null,
    ratingFeedback: null,
    cancellationReason: null,
  };
}

export async function loadSupabaseData(): Promise<void> {
  if (!supabaseClient || !state.supabase.enabled) return;

  try {
    const { data: menuItems, error: menuError } = await supabaseClient
      .from('menu_items')
      .select('*')
      .eq('available', true);
    if (!menuError && menuItems) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const menu: MenuItem[] = menuItems.map((m: any) => ({
        id: String(m.id),
        name: String(m.name ?? ''),
        description: String(m.description ?? ''),
        price: Number(m.price ?? 0),
        category: String(m.category ?? ''),
        image: String(m.image_url ?? ''),
        sector: (m.sector ?? 'cozinha') as Sector,
      }));
      setState({ menu });
    }

    const { data: tables, error: tablesError } = await supabaseClient
      .from('restaurant_tables')
      .select('*');
    if (!tablesError && tables) {
      const t: TablesState = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tables.forEach((row: any) => {
        const number = String(row.number);
        t[number] = {
          status: (row.status ?? 'livre') as
            | 'livre'
            | 'ocupada'
            | 'chamando'
            | 'limpeza',
          lastChange: row.updated_at,
          orderId: undefined,
        };
      });
      setState({ tables: t });
    }

    const { data: orders, error: ordersError } = await supabaseClient
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (!ordersError && orders) {
      const mapped = orders.map(mapDbOrderToOrder);
      setState({ orders: mapped });
    }

    const { data: calls, error: callsError } = await supabaseClient
      .from('waiter_calls')
      .select('*')
      .order('created_at', { ascending: false });
    if (!callsError && calls) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: WaiterCall[] = calls.map((c: any) => ({
        id: c.id,
        table: c.table_number,
        at: c.created_at,
        resolved: !!c.resolved,
      }));
      setState({ waiterCalls: mapped });
    }
  } catch {
    // falha silenciosa: mantém estado local
  } finally {
    setState({ supabaseReady: true });
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let ordersChannel: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let tablesChannel: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let waiterCallsChannel: any = null;

export function initSupabaseRealtime(): void {
  if (!supabaseClient || !state.supabase.enabled || ordersChannel) return;

  ordersChannel = supabaseClient
    .channel('public:orders')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'orders' },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (payload: any) => {
        const order = mapDbOrderToOrder(payload.new ?? payload.old);
        setState((s) => ({
          orders: s.orders.map((o) => (o.id === order.id ? order : o)),
        }));
      },
    )
    .subscribe();

  tablesChannel = supabaseClient
    .channel('public:restaurant_tables')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'restaurant_tables' },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (payload: any) => {
        const row = payload.new ?? payload.old;
        const number = String(row.number);
        setState((s) => ({
          tables: {
            ...s.tables,
            [number]: {
              status: (row.status ?? 'livre') as
                | 'livre'
                | 'ocupada'
                | 'chamando'
                | 'limpeza',
              lastChange: row.updated_at,
            },
          },
        }));
      },
    )
    .subscribe();

  waiterCallsChannel = supabaseClient
    .channel('public:waiter_calls')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'waiter_calls' },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (payload: any) => {
        const row = payload.new ?? payload.old;
        const call: WaiterCall = {
          id: row.id,
          table: row.table_number,
          at: row.created_at,
          resolved: !!row.resolved,
        };
        setState((s) => ({
          waiterCalls: s.waiterCalls.map((c) =>
            c.id === call.id ? call : c,
          ),
        }));
      },
    )
    .subscribe();
}

export function stopSupabaseRealtime(): void {
  if (ordersChannel && supabaseClient) {
    supabaseClient.removeChannel(ordersChannel);
    ordersChannel = null;
  }
  if (tablesChannel && supabaseClient) {
    supabaseClient.removeChannel(tablesChannel);
    tablesChannel = null;
  }
  if (waiterCallsChannel && supabaseClient) {
    supabaseClient.removeChannel(waiterCallsChannel);
    waiterCallsChannel = null;
  }
}

/* ========================================================================
   AÇÕES (estado local + gravação no Supabase quando habilitado)
   ======================================================================== */

export const actions = {
  setProfile(profile: Profile) {
    setState({ profile });
  },

  setAuthUser(user: AuthUser | null) {
    setState({ authUser: user });
  },

  lockAdmin() {
    setState({ authUser: null, profile: 'cliente' });
  },

  setActiveTable(table: string | null) {
    setState((s) => {
      if (!table) return { activeTable: null };
      const tables = { ...s.tables };
      const cur = tables[table];
      if (cur && cur.status === 'livre') {
        tables[table] = { ...cur, status: 'ocupada', lastChange: new Date().toISOString() };
      }
      return { activeTable: table, tables };
    });

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('restaurant_tables')
        .upsert({ number: table, status: 'ocupada', updated_at: new Date().toISOString() })
        .catch(() => {});
    }
  },

  setCartSelectedItemId(id: string | null) {
    setState({ cartSelectedItemId: id });
  },

  addToCart(item: CartItem) {
    setState((s) => ({ cart: [...s.cart, item] }));
  },

  removeFromCart(uid: string) {
    setState((s) => ({ cart: s.cart.filter((c) => c.uid !== uid) }));
  },

  clearCart() {
    setState({ cart: [] });
  },

  placeOrder(origin: Order['origin'], extra: Partial<Order> = {}): Order | null {
    const s = state;
    if (!s.cart.length) return null;
    const subtotal = s.cart.reduce((a, c) => a + c.unitPrice * c.qty, 0);
    const order: Order = {
      id: `PED-${Date.now().toString(36).toUpperCase()}`,
      origin,
      table: origin === 'mesa' ? s.activeTable ?? undefined : undefined,
      status: 'recebido',
      items: s.cart,
      subtotal,
      convenienceFee: 1.99,
      total: subtotal + 1.99 + (extra.deliveryFee ?? 0),
      timeline: [{ label: 'Recebido', at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
      sectorDone: { acougue: false, espeteria: false, copa: false },
      paymentMethod: null,
      payment_status: 'pending',
      paidAmount: null,
      rating: null,
      ratingFeedback: null,
      cancellationReason: null,
      ...extra,
    };

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .insert({
          id: order.id,
          table_number: order.table ?? null,
          customer_name: order.customerName ?? null,
          customer_phone: order.whatsapp ?? null,
          customer_address: order.address ?? null,
          order_type: origin,
          items: order.items,
          total: order.total,
          payment_method: null,
          status: order.status,
          payment_status: 'pending',
          created_at: order.createdAt,
        })
        .catch(() => {});
    }

    setState((st) => ({ orders: [order, ...st.orders], cart: [] }));
    return order;
  },

  advanceOrder(orderId: string, label: string, status: OrderStatus) {
    setState((s) => ({
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              timeline: [...o.timeline, { label, at: new Date().toISOString() }],
            }
          : o,
      ),
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .catch(() => {});
    }
  },

  markSectorDone(orderId: string, sector: keyof Order['sectorDone']) {
    setState((s) => ({
      orders: s.orders.map((o) => {
        if (o.id !== orderId) return o;
        const sectorDone = { ...o.sectorDone, [sector]: true };
        return { ...o, sectorDone };
      }),
    }));
  },

  payOrder(orderId: string, method: PaymentMethod, paidAmount: number, paidByItems = false) {
    setState((s) => ({
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'aguardando_avaliacao',
              paymentMethod: method,
              paidAmount,
              paidByItems,
              payment_status: 'awaiting_confirmation',
              timeline: [
                ...o.timeline,
                { label: 'Pagamento informado', at: new Date().toISOString() },
              ],
            }
          : o,
      ),
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .update({
          payment_method: method,
          status: 'aguardando_avaliacao',
          payment_status: 'awaiting_confirmation',
          updated_at: new Date().toISOString(),
        })
        .eq('id', orderId)
        .catch(() => {});
    }
  },

  confirmPix(orderId: string) {
    setState((s) => ({
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              payment_status: 'paid',
              status: 'pago',
              paidAmount: o.total,
              timeline: [
                ...o.timeline,
                { label: 'Pix confirmado pelo caixa', at: new Date().toISOString() },
              ],
            }
          : o,
      ),
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .update({
          payment_status: 'paid',
          status: 'pago',
          updated_at: new Date().toISOString(),
        })
        .eq('id', orderId)
        .catch(() => {});
    }
  },

  requestCancellation(orderId: string, reason: string) {
    setState((s) => ({
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'cancelamento_solicitado',
              cancellationReason: reason,
              timeline: [
                ...o.timeline,
                { label: 'Cancelamento solicitado', at: new Date().toISOString() },
              ],
            }
          : o,
      ),
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .update({
          status: 'cancelamento_solicitado',
          cancellation_reason: reason,
          updated_at: new Date().toISOString(),
        })
        .eq('id', orderId)
        .catch(() => {});
    }
  },

  approveCancellation(orderId: string) {
    const s = state;
    const order = s.orders.find((o) => o.id === orderId);
    if (!order) return;
    setState((st) => ({
      orders: st.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'cancelado',
              timeline: [
                ...o.timeline,
                { label: 'Cancelado pelo caixa', at: new Date().toISOString() },
              ],
            }
          : o,
      ),
      tables: order.table
        ? {
            ...st.tables,
            [order.table]: {
              ...st.tables[order.table],
              status: 'livre',
              lastChange: new Date().toISOString(),
            },
          }
        : st.tables,
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .update({ status: 'cancelado', updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .catch(() => {});
      if (order.table) {
        supabaseClient
          .from('restaurant_tables')
          .upsert({ number: order.table, status: 'livre', updated_at: new Date().toISOString() })
          .catch(() => {});
      }
    }
  },

  rejectCancellation(orderId: string) {
    setState((s) => ({
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'entregue',
              cancellationReason: null,
              timeline: [
                ...o.timeline,
                { label: 'Cancelamento recusado', at: new Date().toISOString() },
              ],
            }
          : o,
      ),
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .update({ status: 'entregue', updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .catch(() => {});
    }
  },

  rateOrder(orderId: string, stars: number, feedback: string) {
    const s = state;
    const order = s.orders.find((o) => o.id === orderId);
    if (!order) return;
    const rating: RatingRecord = {
      id: `AV-${Date.now().toString(36).toUpperCase()}`,
      table: order.table,
      orderId,
      stars,
      feedback,
      at: new Date().toISOString(),
    };
    setState((st) => ({
      orders: st.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: 'pago', rating: stars, ratingFeedback: feedback }
          : o,
      ),
      ratings: [rating, ...st.ratings],
      tables: order.table
        ? {
            ...st.tables,
            [order.table]: {
              ...st.tables[order.table],
              status: 'limpeza',
              lastChange: new Date().toISOString(),
            },
          }
        : st.tables,
      activeTable: null,
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('orders')
        .update({ status: 'pago', updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .catch(() => {});
      if (order.table) {
        supabaseClient
          .from('restaurant_tables')
          .upsert({ number: order.table, status: 'limpeza', updated_at: new Date().toISOString() })
          .catch(() => {});
      }
    }
  },

  callWaiter(table: string) {
    const call: WaiterCall = {
      id: `CH-${Date.now().toString(36).toUpperCase()}`,
      table,
      at: new Date().toISOString(),
      resolved: false,
    };
    setState((s) => ({
      waiterCalls: [call, ...s.waiterCalls],
      tables: {
        ...s.tables,
        [table]: { ...s.tables[table], status: 'chamando', lastChange: new Date().toISOString() },
      },
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('waiter_calls')
        .insert({ table_number: table, reason: 'Chamado pela mesa', resolved: false })
        .catch(() => {});
      supabaseClient
        .from('restaurant_tables')
        .upsert({ number: table, status: 'chamando', updated_at: new Date().toISOString() })
        .catch(() => {});
    }
  },

  resolveWaiterCall(callId: string) {
    setState((s) => ({
      waiterCalls: s.waiterCalls.map((c) => (c.id === callId ? { ...c, resolved: true } : c)),
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('waiter_calls')
        .update({ resolved: true })
        .eq('id', callId)
        .catch(() => {});
    }
  },

  resolveAllCallsForTable(table: string) {
    setState((s) => ({
      waiterCalls: s.waiterCalls.map((c) => (c.table === table ? { ...c, resolved: true } : c)),
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('waiter_calls')
        .update({ resolved: true })
        .eq('table_number', table)
        .catch(() => {});
    }
  },

  freeTable(table: string) {
    setState((s) => ({
      tables: {
        ...s.tables,
        [table]: { status: 'livre', lastChange: new Date().toISOString() },
      },
    }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('restaurant_tables')
        .upsert({ number: table, status: 'livre', updated_at: new Date().toISOString() })
        .catch(() => {});
    }
  },

  addMenuItem(item: MenuItem) {
    setState((s) => ({ menu: [item, ...s.menu] }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient
        .from('menu_items')
        .insert({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category,
          sector: item.sector,
          image_url: item.image,
          available: true,
        })
        .catch(() => {});
    }
  },

  removeMenuItem(id: string) {
    setState((s) => ({ menu: s.menu.filter((m) => m.id !== id) }));

    if (supabaseClient && state.supabase.enabled) {
      supabaseClient.from('menu_items').delete().eq('id', id).catch(() => {});
    }
  },

  setSupabase(supabase: SupabaseConfig) {
    setState({ supabase });
    if (supabase.enabled && supabaseClient) {
      void loadSupabaseData();
      initSupabaseRealtime();
    }
  },

  resetAll() {
    stopSupabaseRealtime();
    localStorage.removeItem(KEY);
    state = defaultState();
    persist();
    listeners.forEach((l) => l());
  },
};
