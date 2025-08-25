import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let clientInstance: SupabaseClient;
let isSupabaseActive = false;

const isValidUrl = (urlString: string | undefined): boolean => {
  if (!urlString) return false;
  try {
    new URL(urlString);
    return true;
  } catch (e) {
    return false;
  }
};

if (isValidUrl(supabaseUrl) && supabaseAnonKey) {
  clientInstance = createClient(supabaseUrl!, supabaseAnonKey);
  isSupabaseActive = true;
} else {
  if (supabaseUrl) {
    console.error(`[Mock Mode] Invalid Supabase URL provided: "${supabaseUrl}". Please check your .env file.`);
  }
  console.warn('[Mock Mode] Supabase credentials not found or are invalid. Using a mock client for demonstration purposes.');
  
  clientInstance = {
    auth: {
      signUp: async () => ({ data: { user: null, session: null }, error: new Error('Supabase not connected. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.') }),
      signInWithPassword: async () => ({ data: { user: null, session: null }, error: new Error('Supabase not connected.') }),
      signOut: async () => ({ error: null }),
      getUser: async () => ({ data: { user: null }, error: new Error('Supabase not connected.') }),
      onAuthStateChange: () => {
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
    from: (table: string) => ({
      select: async () => ({ data: [], error: new Error(`Supabase not connected. Cannot select from ${table}.`) }),
      insert: async () => ({ data: null, error: new Error(`Supabase not connected. Cannot insert into ${table}.`) }),
      update: async () => ({ data: null, error: new Error(`Supabase not connected. Cannot update ${table}.`) }),
      delete: async () => ({ data: null, error: new Error(`Supabase not connected. Cannot delete from ${table}.`) }),
      on: () => clientInstance,
      subscribe: () => ({ unsubscribe: () => {} }),
    }),
    storage: {
      from: (bucket: string) => ({
        upload: async () => ({ data: null, error: new Error(`Supabase not connected. Cannot upload to ${bucket}.`) }),
        download: async () => ({ data: null, error: new Error(`Supabase not connected. Cannot download from ${bucket}.`) }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  } as unknown as SupabaseClient;
}

export const client = clientInstance;
export const supabaseConnected = isSupabaseActive;
