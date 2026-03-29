"use server";

import { revalidatePath } from "next/cache";
import { APP_ROUTES } from "@/lib/constants";
import { createAdminClient } from "@/lib/db";
import { requireUser } from "@/lib/auth";

function getActionValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function submitApplication(formData: FormData) {
  const user = await requireUser();
  const clubId = getActionValue(formData, "clubId");
  const slug = getActionValue(formData, "slug");

  if (!clubId) {
    return;
  }

  const admin = createAdminClient();

  const { data: clubRow, error: clubLookupError } = await admin
    .from("clubs")
    .select("id")
    .eq("id", clubId)
    .eq("is_active", true)
    .maybeSingle();

  if (clubLookupError || !clubRow) {
    return;
  }

  const { data: existingApplication, error: existingApplicationError } = await admin
    .from("applications")
    .select("id")
    .eq("user_id", user.id)
    .eq("club_id", clubId)
    .maybeSingle();

  if (existingApplicationError) {
    throw new Error("Failed to check application state.");
  }

  if (!existingApplication) {
    const { error: insertError } = await admin.from("applications").insert({
      user_id: user.id,
      club_id: clubId,
      status: "applied",
      note: null,
    });

    if (insertError) {
      throw new Error("Failed to submit application.");
    }
  }

  revalidatePath(APP_ROUTES.me);

  if (slug) {
    revalidatePath(`${APP_ROUTES.clubs}/${slug}`);
  }
}
