import { getSupabaseClient } from '../client';
import { requireSupabaseClient } from '../errors';
import { mapProfile } from '../mappers';
import type { ExperienceLevel, Profile } from '@/types';

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data ? mapProfile(data) : null;
}

export async function upsertProfile(
  userId: string,
  input: {
    first_name: string;
    last_name: string;
    username: string;
    city?: string;
    avatar_url?: string | null;
    experience_level?: ExperienceLevel;
  }
): Promise<Profile> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, ...input })
    .select('*')
    .single();
  if (error) throw error;
  return mapProfile(data);
}

export async function setOnboardingComplete(userId: string, complete: boolean): Promise<void> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { error } = await supabase
    .from('profiles')
    .update({ onboarding_complete: complete })
    .eq('id', userId);
  if (error) throw error;
}

export async function isOnboardingComplete(userId: string): Promise<boolean> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('profiles')
    .select('onboarding_complete')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data?.onboarding_complete);
}
