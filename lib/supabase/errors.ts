export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super('Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
    this.name = 'SupabaseNotConfiguredError';
  }
}

export function requireSupabaseClient<T>(client: T | null): T {
  if (!client) throw new SupabaseNotConfiguredError();
  return client;
}
