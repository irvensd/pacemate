import { getSupabaseClient } from '../client';
import { requireSupabaseClient } from '../errors';
import { mapProfile } from '../mappers';
import type { ExperienceLevel, EventCategory, Profile } from '@/types';
import type {
  AccountOnboardingStatus,
  TrainingSetupStatus,
} from '@/lib/onboarding/accountOnboardingState';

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

export interface RemoteOnboardingStatuses {
  accountOnboardingStatus: AccountOnboardingStatus | null;
  trainingSetupStatus: TrainingSetupStatus | null;
  trainingCategory: EventCategory | null;
  onboardingComplete: boolean;
}

/** Reads extended onboarding columns when present; returns nulls if migration not applied. */
export async function fetchOnboardingStatuses(userId: string): Promise<RemoteOnboardingStatuses> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'onboarding_complete, account_onboarding_status, training_setup_status, training_category'
    )
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    // Column missing or other schema lag — fall back to legacy flag only.
    const complete = await isOnboardingComplete(userId);
    return {
      accountOnboardingStatus: null,
      trainingSetupStatus: null,
      trainingCategory: null,
      onboardingComplete: complete,
    };
  }

  return {
    onboardingComplete: Boolean(data?.onboarding_complete),
    accountOnboardingStatus:
      (data?.account_onboarding_status as AccountOnboardingStatus | null) ?? null,
    trainingSetupStatus: (data?.training_setup_status as TrainingSetupStatus | null) ?? null,
    trainingCategory: (data?.training_category as EventCategory | null) ?? null,
  };
}

export async function syncOnboardingStatuses(
  userId: string,
  input: {
    accountOnboardingStatus?: AccountOnboardingStatus;
    trainingSetupStatus?: TrainingSetupStatus;
    trainingCategory?: EventCategory | null;
    onboardingComplete?: boolean;
  }
): Promise<void> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const payload: Record<string, unknown> = {};
  if (input.accountOnboardingStatus !== undefined) {
    payload.account_onboarding_status = input.accountOnboardingStatus;
  }
  if (input.trainingSetupStatus !== undefined) {
    payload.training_setup_status = input.trainingSetupStatus;
  }
  if (input.trainingCategory !== undefined) {
    payload.training_category = input.trainingCategory;
  }
  if (input.onboardingComplete !== undefined) {
    payload.onboarding_complete = input.onboardingComplete;
  }
  if (Object.keys(payload).length === 0) return;

  const { error } = await supabase.from('profiles').update(payload).eq('id', userId);
  if (error) {
    // Ignore until migration is applied; local state remains source of truth.
    if (input.onboardingComplete !== undefined) {
      await setOnboardingComplete(userId, input.onboardingComplete);
    }
  }
}
