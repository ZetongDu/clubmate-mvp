"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APP_ROUTES, SESSION_COOKIE_NAME } from "@/lib/constants";
import { createAdminClient } from "@/lib/db";
import {
  buildSessionCookieOptions,
  createSessionToken,
  getSessionExpiryDate,
  hashSessionToken,
  normalizePhone,
} from "@/lib/session";
import type { AuthActionState, StartFormFields, UserRole } from "@/types/auth";

function getFieldValue(formData: FormData, key: keyof StartFormFields) {
  return String(formData.get(key) ?? "").trim();
}

export async function createOrResumeSession(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const fields: StartFormFields = {
    name: getFieldValue(formData, "name"),
    phone: getFieldValue(formData, "phone"),
    campus: getFieldValue(formData, "campus"),
    grade: getFieldValue(formData, "grade"),
  };

  if (!fields.name || !fields.phone || !fields.campus || !fields.grade) {
    return {
      message: "请完整填写姓名、手机号、校区和年级。",
      fields,
    };
  }

  const normalizedPhone = normalizePhone(fields.phone);

  if (normalizedPhone.length < 6 || normalizedPhone.length > 20) {
    return {
      message: "请输入有效手机号。",
      fields,
    };
  }

  const admin = createAdminClient();

  const { data: existingUser, error: existingUserError } = await admin
    .from("users")
    .select("id, role")
    .eq("phone", normalizedPhone)
    .maybeSingle();

  if (existingUserError) {
    return {
      message: "当前暂时无法进入，请稍后重试。",
      fields,
    };
  }

  let userId = existingUser?.id;
  const role: UserRole = existingUser?.role ?? "student";

  if (userId) {
    const { error: updateError } = await admin
      .from("users")
      .update({
        name: fields.name,
        campus: fields.campus,
        grade: fields.grade,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (updateError) {
      return {
        message: "已找到你的信息，但更新失败，请稍后重试。",
        fields,
      };
    }
  } else {
    const { data: createdUser, error: createUserError } = await admin
      .from("users")
      .insert({
        name: fields.name,
        phone: normalizedPhone,
        campus: fields.campus,
        grade: fields.grade,
        role,
      })
      .select("id")
      .single();

    if (createUserError || !createdUser) {
      return {
        message: "创建资料失败，请稍后重试。",
        fields,
      };
    }

    userId = createdUser.id;
  }

  const { error: revokeSessionsError } = await admin
    .from("user_sessions")
    .delete()
    .eq("user_id", userId);

  if (revokeSessionsError) {
    return {
      message: "当前无法完成登录，请重试。",
      fields,
    };
  }

  const sessionToken = createSessionToken();
  const tokenHash = hashSessionToken(sessionToken);
  const expiresAt = getSessionExpiryDate();

  const { error: createSessionError } = await admin.from("user_sessions").insert({
    user_id: userId,
    token_hash: tokenHash,
    expires_at: expiresAt.toISOString(),
  });

  if (createSessionError) {
    return {
      message: "资料已保存，但进入失败，请重试。",
      fields,
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    sessionToken,
    buildSessionCookieOptions(expiresAt),
  );

  redirect(APP_ROUTES.clubs);
}

export async function logout() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionToken) {
    const admin = createAdminClient();

    await admin
      .from("user_sessions")
      .delete()
      .eq("token_hash", hashSessionToken(sessionToken));
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect(APP_ROUTES.start);
}
