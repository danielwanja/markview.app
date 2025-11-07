import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      user_api_keys: {
        Row: {
          id: string;
          user_id: string;
          provider: 'openai' | 'anthropic' | 'google' | 'cohere';
          encrypted_key: string;
          key_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_api_keys']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_api_keys']['Insert']>;
      };
      presentations: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          target_audience: string;
          theme: 'default' | 'dark' | 'light' | 'purple' | 'blue';
          created_at: string;
          updated_at: string;
          markdown_export: string;
        };
        Insert: Omit<Database['public']['Tables']['presentations']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['presentations']['Insert']>;
      };
      slides: {
        Row: {
          id: string;
          presentation_id: string;
          slide_number: number;
          title: string;
          content: string;
          speaker_notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['slides']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['slides']['Insert']>;
      };
      generation_history: {
        Row: {
          id: string;
          user_id: string;
          presentation_id: string | null;
          provider: string;
          model: string;
          prompt: string;
          tokens_used: number;
          status: 'pending' | 'success' | 'error';
          error_message: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['generation_history']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['generation_history']['Insert']>;
      };
    };
  };
};
