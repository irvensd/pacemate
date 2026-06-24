import type {
  AnnualRecap,
  AnnualRecapCardType,
  SharePrivacySettings,
  YearInMotionDemoVariant,
} from '@/types';
import type { AppDataSnapshot } from '@/types/appData';

export const ANNUAL_RECAP_VERSION = 1;

export interface AnnualRecapInput {
  state: AppDataSnapshot;
  profileId: string;
  recapYear: number;
  forceRegenerate?: boolean;
}

export interface RecapStoryMetric {
  label: string;
  value: string;
}

export interface RecapSharePayload {
  headline: string;
  subline?: string;
  statLines: string[];
  eventName?: string;
  finishTime?: string;
}

export interface RecapStorySlide {
  id: string;
  cardType: AnnualRecapCardType;
  title: string;
  subtitle: string;
  metrics: RecapStoryMetric[];
  heroStat?: string;
  sharePayload: RecapSharePayload;
  shareable: boolean;
}

export interface AnnualRecapResult {
  recap: AnnualRecap;
  slides: RecapStorySlide[];
  fromCache: boolean;
}

export type ShareCardFormat = 'story' | 'feed' | 'square';

export interface ShareCardLayout {
  year: number;
  titleLine: string;
  statLines: string[];
  showWordmark: boolean;
  width: number;
  height: number;
  privacy: SharePrivacySettings;
}

export interface YearInMotionAvailability {
  isAvailable: boolean;
  recapYear: number;
  profileSubtitle: string;
  isPreview: boolean;
}
