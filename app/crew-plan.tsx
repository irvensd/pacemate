import { useState, useEffect } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { PlanBadge } from '@/components/subscription/ProBadge';
import { SubscriptionStatusCard } from '@/components/subscription/SubscriptionStatusCard';
import { useSubscription } from '@/hooks/useSubscription';
import { BILLING_LABELS } from '@/types';
import type { BillingOption } from '@/types';

const FREE_FEATURES = [
  'One active race prep cycle',
  'Up to 4 Crew members',
  'Weekly planning & check-ins',
  'Shared calendar & activity feed',
  'Basic station score logging',
];

const PRO_FEATURES = [
  'Up to 12 Crew members',
  'Advanced Race Strategy planner',
  'Partner readiness score',
  'Full race-day plan & checklist',
  'Weekly Review insights',
  'Unlimited race prep cycles',
];

type PlanModal = 'manage' | 'downgrade' | 'reset' | null;

export default function CrewPlanScreen() {
  const {
    plan,
    isPro,
    isAdmin,
    isDemoMode,
    billingOption,
    memberCount,
    memberLimit,
    crewName,
    crewId,
    lastChangeMessage,
    clearChangeMessage,
    openPaywall,
    switchDemoPlan,
    resetDemo,
  } = useSubscription();

  const [planModal, setPlanModal] = useState<PlanModal>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (lastChangeMessage) {
      setToastMessage(lastChangeMessage);
      setToastVisible(true);
      clearChangeMessage();
      const t = setTimeout(() => setToastVisible(false), 4000);
      return () => clearTimeout(t);
    }
  }, [lastChangeMessage, clearChangeMessage]);

  const runPlanChange = async (action: () => Promise<unknown>) => {
    if (!crewId) {
      setToastMessage('No active Crew found.');
      setToastVisible(true);
      return;
    }
    setBusy(true);
    try {
      await action();
      setPlanModal(null);
    } finally {
      setBusy(false);
    }
  };

  const handleSwitchPro = (billing: BillingOption) =>
    runPlanChange(() => switchDemoPlan('pro', billing));

  const handleDowngrade = () => runPlanChange(() => switchDemoPlan('free'));

  const handleReset = () => runPlanChange(() => resetDemo());

  return (
    <ScreenContainer noSafeTop>
      <ScreenHeader title="Crew Plan" showBack />

      <SubscriptionStatusCard />

      <Card className="mb-4">
        <Text className="text-overline text-text-tertiary uppercase mb-1">Current Crew</Text>
        <View className="flex-row items-center gap-2 flex-wrap">
          <Text className="text-title text-text-primary font-semibold">{crewName}</Text>
          <PlanBadge plan={plan} />
        </View>
        <Text className="text-body text-text-secondary mt-2">
          {memberCount} of {memberLimit} members
        </Text>
        <Text className="text-body text-text-secondary mt-1">
          {isPro ? 'Unlimited race prep cycles' : '1 active race prep cycle'}
        </Text>
        {isPro && billingOption && (
          <Text className="text-caption text-accent mt-2">{BILLING_LABELS[billingOption]}</Text>
        )}
      </Card>

      {!isPro ? (
        <>
          <Card className="mb-4">
            <Text className="text-title text-text-primary font-semibold mb-2">
              You are on Veyrivo Free
            </Text>
            {FREE_FEATURES.map((f) => (
              <Text key={f} className="text-body text-text-secondary py-0.5">· {f}</Text>
            ))}
          </Card>
          <Button title="View Pro Plans" onPress={openPaywall} className="mb-4" />
        </>
      ) : (
        <>
          <Card className="mb-4">
            <Text className="text-title text-text-primary font-semibold mb-2">
              Veyrivo Pro is active
            </Text>
            {billingOption && (
              <Text className="text-body text-accent mb-3">{BILLING_LABELS[billingOption]}</Text>
            )}
            {PRO_FEATURES.map((f) => (
              <Text key={f} className="text-body text-text-secondary py-0.5">· {f}</Text>
            ))}
          </Card>
          {isAdmin && isDemoMode && (
            <Button
              title="Manage Demo Plan"
              variant="outline"
              onPress={() => setPlanModal('manage')}
              className="mb-4"
            />
          )}
        </>
      )}

      {isAdmin && isDemoMode && (
        <Pressable onPress={() => setPlanModal('reset')}>
          <Card className="mb-6 py-3 border-dashed border-border">
            <Text className="text-caption text-text-tertiary text-center">Reset Demo Subscription</Text>
          </Card>
        </Pressable>
      )}

      <Modal visible={planModal === 'manage'} animationType="slide" transparent onRequestClose={() => setPlanModal(null)}>
        <Pressable className="flex-1 bg-black/70 justify-end" onPress={() => setPlanModal(null)}>
          <Pressable className="bg-background rounded-t-2xl px-5 pt-5 pb-8 border-t border-border" onPress={(e) => e.stopPropagation()}>
            <Text className="text-title text-text-primary font-bold mb-1">Demo Plan Controls</Text>
            <Text className="text-caption text-warning mb-4">
              Demo controls — no payment is processed.
            </Text>

            <Pressable onPress={() => setPlanModal('downgrade')}>
              <Card className="mb-2 flex-row items-center py-3.5">
                <Text className="text-body text-text-primary flex-1">Switch to Free</Text>
                <ChevronRight size={18} color="#636366" />
              </Card>
            </Pressable>
            {(['monthly', 'yearly', 'race_pass'] as BillingOption[]).map((b) => (
              <Pressable key={b} onPress={() => handleSwitchPro(b)} disabled={busy}>
                <Card className="mb-2 flex-row items-center py-3.5">
                  <Text className="text-body text-text-primary flex-1">
                    Switch to {BILLING_LABELS[b]}
                  </Text>
                  <ChevronRight size={18} color="#636366" />
                </Card>
              </Pressable>
            ))}
            <Button title="Close" variant="ghost" onPress={() => setPlanModal(null)} className="mt-2" />
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={planModal === 'downgrade'} animationType="fade" transparent onRequestClose={() => setPlanModal('manage')}>
        <Pressable className="flex-1 bg-black/70 items-center justify-center px-6" onPress={() => setPlanModal('manage')}>
          <Pressable className="w-full" onPress={(e) => e.stopPropagation()}>
            <Card className="w-full">
              <Text className="text-title text-text-primary font-bold mb-2">Switch to Free?</Text>
              <Text className="text-body text-text-secondary mb-6 leading-6">
                Your advanced strategy, full history, and Pro insights will remain saved but become locked.
              </Text>
              <Button
                title="Switch to Free"
                variant="outline"
                onPress={handleDowngrade}
                loading={busy}
                className="mb-2"
              />
              <Button title="Keep Pro" onPress={() => setPlanModal('manage')} disabled={busy} />
            </Card>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={planModal === 'reset'} animationType="fade" transparent onRequestClose={() => setPlanModal(null)}>
        <Pressable className="flex-1 bg-black/70 items-center justify-center px-6" onPress={() => setPlanModal(null)}>
          <Pressable className="w-full" onPress={(e) => e.stopPropagation()}>
            <Card className="w-full">
              <Text className="text-title text-text-primary font-bold mb-2">Reset Demo Subscription?</Text>
              <Text className="text-body text-text-secondary mb-6 leading-6">
                Resets your Crew plan to Free. All Crew, workout, and strategy data stays intact.
              </Text>
              <Button
                title="Reset to Free"
                variant="outline"
                onPress={handleReset}
                loading={busy}
                className="mb-2"
              />
              <Button title="Cancel" onPress={() => setPlanModal(null)} disabled={busy} />
            </Card>
          </Pressable>
        </Pressable>
      </Modal>

      <Toast message={toastMessage} visible={toastVisible} />
    </ScreenContainer>
  );
}
