import { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import { generateAnnualRecap, getYearInMotionAvailability } from '@/lib/recaps';
import type { AnnualRecapCardType } from '@/types';
import type { AnnualRecapResult } from '@/lib/recaps/annualRecapTypes';

export function useYearInMotion(options?: { preview?: boolean; year?: number }) {
  const { data: appData, isLoading } = useAppDataSnapshot();
  const user = useCurrentUser();
  const cacheYearInMotionRecap = useAuthStore((s) => s.cacheYearInMotionRecap);
  const logYearInMotionShare = useAuthStore((s) => s.logYearInMotionShare);

  const [result, setResult] = useState<AnnualRecapResult | null>(null);

  const availability = useMemo(
    () => getYearInMotionAvailability({ preview: options?.preview }),
    [options?.preview]
  );

  const recapYear = options?.year ?? availability.recapYear;

  useEffect(() => {
    if (!appData || !user) {
      setResult(null);
      return;
    }
    const generated = generateAnnualRecap({
      state: appData,
      profileId: user.id,
      recapYear,
      forceRegenerate: options?.preview,
    });
    setResult(generated);
    if (!generated.fromCache && generated.recap.total_completed_sessions >= 3) {
      void cacheYearInMotionRecap(generated.recap);
    }
  }, [appData, user, recapYear, options?.preview]);

  const hasEnoughData = (result?.recap.total_completed_sessions ?? 0) >= 3;

  return {
    availability,
    isLoading,
    hasEnoughData,
    recap: result?.recap ?? null,
    slides: hasEnoughData ? (result?.slides ?? []) : [],
    athleteName: user?.first_name ?? 'Athlete',
    canShareWithCrew: false,
    shareWithCrew: async () => {},
    logShare: async (
      cardType: AnnualRecapCardType,
      shareType: 'native_share' | 'exported_image'
    ) => {
      if (!result?.recap) return;
      await logYearInMotionShare({ recapId: result.recap.id, cardType, shareType });
    },
  };
}
