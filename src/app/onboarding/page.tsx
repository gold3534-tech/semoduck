import { OnboardingForm } from "@/app/onboarding/onboarding-form";
import { createDataSupabaseClient } from "@/shared/api/supabase/data.server";

async function getInterests() {
  const admin = createDataSupabaseClient();
  const { data } = await admin.from("interests").select("name").order("name");
  return (data ?? []).map((interest) => interest.name);
}

export default async function OnboardingPage() {
  const interests = await getInterests();
  return <OnboardingForm interests={interests} />;
}
