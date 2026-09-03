import { isSupabaseConfigured } from '../lib/supabase';

export function Home() {
  return (
    <main>
      <h1>Home</h1>
      <p>
        Supabase:{' '}
        {isSupabaseConfigured
          ? 'keys loaded from .env'
          : 'not configured — copy .env.example to .env'}
      </p>
    </main>
  );
}
