"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createOrResumeSession } from "@/app/actions/auth";
import { CAMPUSES, GRADES } from "@/lib/constants";
import {
  getCampusDisplayLabel,
  getGradeDisplayLabel,
} from "@/lib/display";
import type { AuthActionState } from "@/types/auth";

const initialState: AuthActionState = {
  message: "",
  fields: {
    name: "",
    phone: "",
    campus: "",
    grade: "",
  },
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "进入中..." : "进入 ClubMate"}
    </button>
  );
}

export function StartForm() {
  const [state, formAction] = useActionState(createOrResumeSession, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          姓名
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={state.fields?.name ?? ""}
          placeholder="例如：张三"
          className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition focus:border-accent"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="phone" className="text-sm font-medium text-foreground">
          手机号
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          defaultValue={state.fields?.phone ?? ""}
          placeholder="请输入常用手机号"
          className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition focus:border-accent"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label
            htmlFor="campus"
            className="text-sm font-medium text-foreground"
          >
            校区
          </label>
          <select
            id="campus"
            name="campus"
            required
            defaultValue={state.fields?.campus ?? ""}
            className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition focus:border-accent"
          >
            <option value="" disabled>
              请选择
            </option>
            {CAMPUSES.map((campus) => (
              <option key={campus} value={campus}>
                {getCampusDisplayLabel(campus)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="grade" className="text-sm font-medium text-foreground">
            年级
          </label>
          <select
            id="grade"
            name="grade"
            required
            defaultValue={state.fields?.grade ?? ""}
            className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition focus:border-accent"
          >
            <option value="" disabled>
              请选择
            </option>
            {GRADES.map((grade) => (
              <option key={grade} value={grade}>
                {getGradeDisplayLabel(grade)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-border/80 bg-background/80 p-4 text-xs leading-5 text-stone-600">
        填写基础信息后，即可继续查看社团推荐、收藏与报名进度。
      </div>

      {state.message ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {state.message}
        </div>
      ) : null}

      <SubmitButton />
    </form>
  );
}
