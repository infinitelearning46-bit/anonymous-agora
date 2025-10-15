import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Article = {
  id: string;
  title: string;
  content: string;
  image_url?: string;
  audio_url?: string;
  video_url?: string;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  message: string;
  anonymous_name: string;
  created_at: string;
  deleted: boolean;
};
