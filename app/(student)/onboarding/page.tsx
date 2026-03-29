import { redirect } from "next/navigation";
import { APP_ROUTES } from "@/lib/constants";

export default function OnboardingPage() {
  redirect(APP_ROUTES.clubs);
}
