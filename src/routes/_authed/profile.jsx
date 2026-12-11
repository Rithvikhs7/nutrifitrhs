import { createFileRoute } from "@tanstack/react-router";
import PageHeader from "@/components/PageHeader";
import ProfileEditor from "@/components/profile/ProfileEditor";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import { useProfile } from "@/hooks/data";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "NutriFit — Profile" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { data: profile, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="py-28 text-center font-heading text-[11px] uppercase tracking-[0.22em] text-white/30">
        Loading…
      </div>
    );
  }

  if (!profile) return <OnboardingWizard profile={null} />;

  return (
    <div>
      <PageHeader
        eyebrow="You"
        title="Profile & targets"
        description="Everything in the app is derived from these numbers. Change them and the week and macros update with you."
      />
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <ProfileEditor profile={profile} />
      </div>
    </div>
  );
}