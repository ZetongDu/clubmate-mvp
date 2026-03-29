"use server";

import { revalidatePath } from "next/cache";
import { APP_ROUTES } from "@/lib/constants";
import { createAdminClient } from "@/lib/db";
import { requireUser } from "@/lib/auth";

function getActionValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function toggleBookmark(formData: FormData) {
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

  const { data: existingBookmark, error: existingBookmarkError } = await admin
    .from("bookmarks")
    .select("id")
    .eq("user_id", user.id)
    .eq("club_id", clubId)
    .maybeSingle();

  if (existingBookmarkError) {
    throw new Error("Failed to check bookmark state.");
  }

  if (existingBookmark) {
    const { error: deleteError } = await admin
      .from("bookmarks")
      .delete()
      .eq("id", existingBookmark.id);

    if (deleteError) {
      throw new Error("Failed to remove bookmark.");
    }
  } else {
    const { error: insertError } = await admin.from("bookmarks").insert({
      user_id: user.id,
      club_id: clubId,
    });

    if (insertError) {
      throw new Error("Failed to save bookmark.");
    }
  }

  revalidatePath(APP_ROUTES.clubs);
  revalidatePath(APP_ROUTES.match);
  revalidatePath(APP_ROUTES.me);

  if (slug) {
    revalidatePath(`${APP_ROUTES.clubs}/${slug}`);
  }
}
