"use server";

import { redirect } from "next/navigation";
import { APP_ROUTES } from "@/lib/constants";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/db";
import {
  buildProfileSnapshot,
  buildStudentProfileUpsert,
  evaluateRecommendations,
  getEmptyProfileQuickFormFields,
  listActiveClubsForRecommendations,
  parseProfileQuickForm,
  validateProfileQuickForm,
} from "@/lib/match";
import type { MatchActionState } from "@/types/match";

const EMPTY_STATE: MatchActionState = {
  message: "",
  fields: getEmptyProfileQuickFormFields(),
};

export async function saveProfileAndGenerateRecommendations(
  _previousState: MatchActionState = EMPTY_STATE,
  formData: FormData,
): Promise<MatchActionState> {
  const user = await requireUser();
  const fields = parseProfileQuickForm(formData);
  const validationMessage = validateProfileQuickForm(fields);

  if (validationMessage) {
    return {
      message: validationMessage,
      fields,
    };
  }

  const admin = createAdminClient();

  const { error: profileError } = await admin.from("student_profiles").upsert(
    buildStudentProfileUpsert(user.id, fields),
    {
      onConflict: "user_id",
    },
  );

  if (profileError) {
    return {
      message: "保存推荐画像失败，请稍后重试。",
      fields,
    };
  }

  const clubs = await listActiveClubsForRecommendations();
  const profileSnapshot = buildProfileSnapshot(user, fields);
  const resultsSnapshot = evaluateRecommendations(profileSnapshot, clubs);

  const { error: recommendationError } = await admin
    .from("recommendation_runs")
    .insert({
      user_id: user.id,
      profile_snapshot: profileSnapshot,
      results_snapshot: resultsSnapshot,
    });

  if (recommendationError) {
    return {
      message: "推荐生成失败，请稍后再试。",
      fields,
    };
  }

  redirect(APP_ROUTES.match);
}
