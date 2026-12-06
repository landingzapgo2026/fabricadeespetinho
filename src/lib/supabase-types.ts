/**
 * Tipos gerados do esquema do Supabase.
 * Mantenha sincronizado com supabase/schema.sql.
 */
export type PaymentStatus = 'pending' | 'awaiting_confirmation' | 'paid';

export interface Database {
  public: {
    Tables: {
      store_settings: {
        Row: {
          id: string;
          name: string;
          cnpj: string | null;
          phone: string | null;
          address: string | null;
          city: string | null;
          pix_key: string | null;
          pix_merchant_name: string | null;
          pix_merchant_city: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          cnpj?: string | null;
          phone?: string | null;
          address?: string | null;
          city?: string | null;
          pix_key?: string | null;
          pix_merchant_name?: string | null;
          pix_merchant_city?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          cnpj?: string | null;
          phone?: string | null;
          address?: string | null;
          city?: string | null;
          pix_key?: string | null;
          pix_merchant_name?: string | null;
          pix_merchant_city?: string | null;
          updated_at?: string;
        };
      };
      menu_items: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          price: number;
          category: string;
          sector: string;
          image_url: string | null;
          available: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          price: number;
          category: string;
          sector: string;
          image_url?: string | null;
          available?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          price?: number;
          category?: string;
          sector?: string;
          image_url?: string | null;
          available?: boolean;
          created_at?: string;
        };
      };
      restaurant_tables: {
        Row: {
          number: string;
          status: string;
          current_total: number;
          updated_at: string;
        };
        Insert: {
          number: string;
          status?: string;
          current_total?: number;
          updated_at?: string;
        };
        Update: {
          number?: string;
          status?: string;
          current_total?: number;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          table_number: string | null;
          customer_name: string | null;
          customer_phone: string | null;
          customer_address: string | null;
          order_type: string;
          items: unknown;
          total: number;
          payment_method: string | null;
          status: string;
          payment_status: PaymentStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          table_number?: string | null;
          customer_name?: string | null;
          customer_phone?: string | null;
          customer_address?: string | null;
          order_type: string;
          items?: unknown;
          total: number;
          payment_method?: string | null;
          status?: string;
          payment_status?: PaymentStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          table_number?: string | null;
          customer_name?: string | null;
          customer_phone?: string | null;
          customer_address?: string | null;
          order_type?: string;
          items?: unknown;
          total?: number;
          payment_method?: string | null;
          status?: string;
          payment_status?: PaymentStatus;
          created_at?: string;
        };
      };
      waiter_calls: {
        Row: {
          id: string;
          table_number: string;
          reason: string | null;
          resolved: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          table_number: string;
          reason?: string | null;
          resolved?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          table_number?: string;
          reason?: string | null;
          resolved?: boolean;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
