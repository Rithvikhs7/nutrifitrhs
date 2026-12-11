import { createFileRoute } from "@tanstack/react-router";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import { useProfile } from "@/hooks/data";

export const Route = createFileRoute("/_authed/onboarding")({
  head: () => ({ meta: [{ title: "NutriFit — Set up your plan" }] }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const { data: profile, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="py-28 text-center font-heading text-[11px] uppercase tracking-[0.22em] text-white/30">
        Loading…
      </div>
    );
  }

  return <OnboardingWizard profile={profile} />;
}