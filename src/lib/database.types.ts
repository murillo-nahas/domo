export type RecurringKind = 'fixed' | 'subscription';
export type ChargeKind = 'card' | 'pix';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          salary_cents: number;
          reserve_cents: number;
          reserve_goal_cents: number;
          created_at: string;
        };
        Insert: {
          id: string;
          name?: string;
          email?: string;
          salary_cents?: number;
          reserve_cents?: number;
          reserve_goal_cents?: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          salary_cents?: number;
          reserve_cents?: number;
          reserve_goal_cents?: number;
        };
        Relationships: [];
      };
      cards: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          invoice_cents: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          invoice_cents?: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          invoice_cents?: number;
        };
        Relationships: [];
      };
      recurring_items: {
        Row: {
          id: string;
          user_id: string;
          kind: RecurringKind;
          name: string;
          monthly_cents: number;
          sort_order: number;
          card_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind: RecurringKind;
          name: string;
          monthly_cents: number;
          sort_order?: number;
          card_id?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          monthly_cents?: number;
          sort_order?: number;
          card_id?: string | null;
        };
        Relationships: [];
      };
      installments: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          installment_cents: number;
          current_installment: number;
          total_installments: number;
          charge: ChargeKind;
          card_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          installment_cents: number;
          current_installment: number;
          total_installments: number;
          charge: ChargeKind;
          card_id?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          installment_cents?: number;
          current_installment?: number;
          total_installments?: number;
          charge?: ChargeKind;
          card_id?: string | null;
        };
        Relationships: [];
      };
      income_months: {
        Row: {
          id: string;
          user_id: string;
          year: number;
          month: number;
          amount_cents: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          year: number;
          month: number;
          amount_cents?: number;
          created_at?: string;
        };
        Update: {
          amount_cents?: number;
        };
        Relationships: [];
      };
      contribution_months: {
        Row: {
          id: string;
          user_id: string;
          year: number;
          month: number;
          amount_cents: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          year: number;
          month: number;
          amount_cents?: number;
          created_at?: string;
        };
        Update: {
          amount_cents?: number;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
