"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveProfileAndGenerateRecommendations } from "@/app/actions/match";
import {
  ACTIVITY_TIME_OPTIONS,
  GROWTH_GOAL_OPTIONS,
  INTEREST_OPTIONS,
  INTERVIEW_OPTIONS,
  ORIENTATION_OPTIONS,
  SOCIAL_PREFERENCE_OPTIONS,
  TIME_COMMITMENT_OPTIONS,
} from "@/lib/match-config";
import { getCampusDisplayLabel } from "@/lib/display";
import { cn } from "@/lib/utils";
import type { MatchActionState, ProfileQuickFormFields } from "@/types/match";

type ProfileQuickFormProps = {
  initialFields: ProfileQuickFormFields;
  campus: string;
  hasLatestRun: boolean;
  latestGeneratedAt?: string | null;
};

type CheckboxGroupProps = {
  name: keyof Pick<
    ProfileQuickFormFields,
    "interests" | "growth_goals" | "orientations" | "preferred_activity_times"
  >;
  label: string;
  description: string;
  options: Array<{ value: string; label: string }>;
  selected: string[];
};

type RadioGroupProps = {
  name: keyof Pick<
    ProfileQuickFormFields,
    "social_preference" | "time_commitment" | "accepts_interview"
  >;
  label: string;
  options: Array<{ value: string; label: string }>;
  selected: string;
};

type FieldCardProps = {
  children: React.ReactNode;
  className?: string;
};

function FieldCard({ children, className }: FieldCardProps) {
  return (
    <section
      className={cn(
        "rounded-[24px] border border-border bg-background/90 p-4",
        className,
      )}
    >
      {children}
    </section>
  );
}

function SubmitButton({ hasLatestRun }: { hasLatestRun: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-accent px-4 text-sm font-semibold text-accent-foreground shadow-[0_14px_30px_rgba(15,118,110,0.18)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "生成中..." : hasLatestRun ? "重新生成推荐" : "生成推荐"}
    </button>
  );
}

function CheckboxGroup({
  name,
  label,
  description,
  options,
  selected,
}: CheckboxGroupProps) {
  return (
    <FieldCard>
      <div className="space-y-3">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">{label}</h3>
          <p className="text-xs leading-5 text-muted">{description}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {options.map((option) => (
            <label key={option.value} className="block cursor-pointer">
              <input
                type="checkbox"
                name={name}
                value={option.value}
                defaultChecked={selected.includes(option.value)}
                className="peer sr-only"
              />
              <span className="flex min-h-[68px] items-start gap-3 rounded-[22px] border border-border bg-card px-4 py-3 text-sm leading-6 text-stone-700 transition peer-checked:border-accent peer-checked:bg-soft-accent/60 peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-accent/20">
                <span className="mt-1 h-4 w-4 rounded-full border border-stone-300 bg-white transition peer-checked:border-accent peer-checked:bg-accent peer-checked:shadow-[0_0_0_4px_rgba(15,118,110,0.12)]" />
                <span>{option.label}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </FieldCard>
  );
}

function RadioGroup({ name, label, options, selected }: RadioGroupProps) {
  return (
    <FieldCard>
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">{label}</h3>
        <div className="grid grid-cols-1 gap-3">
          {options.map((option) => (
            <label key={option.value} className="block cursor-pointer">
              <input
                type="radio"
                name={name}
                value={option.value}
                defaultChecked={selected === option.value}
                className="peer sr-only"
              />
              <span className="flex min-h-[60px] items-center gap-3 rounded-[22px] border border-border bg-card px-4 py-3 text-sm leading-6 text-stone-700 transition peer-checked:border-accent peer-checked:bg-soft-accent/60 peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-accent/20">
                <span className="h-4 w-4 rounded-full border border-stone-300 bg-white transition peer-checked:border-accent peer-checked:bg-accent peer-checked:shadow-[0_0_0_4px_rgba(15,118,110,0.12)]" />
                <span>{option.label}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </FieldCard>
  );
}

export function ProfileQuickForm({
  initialFields,
  campus,
  hasLatestRun,
  latestGeneratedAt,
}: ProfileQuickFormProps) {
  const initialState: MatchActionState = {
    message: "",
    fields: initialFields,
  };
  const [state, formAction] = useActionState(
    saveProfileAndGenerateRecommendations,
    initialState,
  );
  const fields = state.fields;

  return (
    <form
      action={formAction}
      className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]"
    >
      <div className="space-y-5">
        <section className="rounded-[24px] border border-border bg-background/90 p-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-soft-accent px-3 py-1 text-xs font-medium text-accent">
                推荐画像
              </span>
              <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted">
                当前校区：{getCampusDisplayLabel(campus)}
              </span>
              {latestGeneratedAt ? (
                <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted">
                  最近快照：{latestGeneratedAt}
                </span>
              ) : null}
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                生成你的社团推荐
              </h2>
              <p className="text-sm leading-6 text-muted">
                填写推荐所需的信息，提交后生成匹配结果。
              </p>
            </div>
          </div>
        </section>

        <CheckboxGroup
          name="interests"
          label="你现在最关注哪些方向？"
          description="至少选择 1 项。"
          options={INTEREST_OPTIONS}
          selected={fields.interests}
        />

        <CheckboxGroup
          name="growth_goals"
          label="你更希望通过社团获得什么？"
          description="至少选择 1 项。"
          options={GROWTH_GOAL_OPTIONS}
          selected={fields.growth_goals}
        />

        <RadioGroup
          name="social_preference"
          label="你偏好的社交氛围"
          options={SOCIAL_PREFERENCE_OPTIONS}
          selected={fields.social_preference}
        />

        <RadioGroup
          name="time_commitment"
          label="你当前愿意投入的时间强度"
          options={TIME_COMMITMENT_OPTIONS}
          selected={fields.time_commitment}
        />

        <CheckboxGroup
          name="orientations"
          label="你更偏向哪些能力倾向？"
          description="至少选择 1 项。"
          options={ORIENTATION_OPTIONS}
          selected={fields.orientations}
        />

        <RadioGroup
          name="accepts_interview"
          label="你是否接受面试或测试？"
          options={INTERVIEW_OPTIONS}
          selected={fields.accepts_interview}
        />

        <CheckboxGroup
          name="preferred_activity_times"
          label="你更方便参与的活动时间"
          description="至少选择 1 项。"
          options={ACTIVITY_TIME_OPTIONS}
          selected={fields.preferred_activity_times}
        />

        <FieldCard>
          <div className="space-y-3">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground">自我补充（可选）</h3>
              <p className="text-xs leading-5 text-muted">
                会被保存到画像中。
              </p>
            </div>

            <textarea
              name="bio"
              rows={4}
              defaultValue={fields.bio}
              placeholder="例如：我想提升表达，但不想加入节奏特别高的社团。"
              className="w-full rounded-[22px] border border-border bg-card px-4 py-3 text-sm leading-6 outline-none transition focus:border-accent"
            />
          </div>
        </FieldCard>

        {state.message ? (
          <div className="rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {state.message}
          </div>
        ) : null}

        <div className="rounded-[24px] border border-border bg-background/90 p-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {hasLatestRun ? "更新你的推荐快照" : "生成第一版推荐"}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  提交后将保存当前画像并生成新的推荐结果。
                </p>
              </div>
            </div>

            <SubmitButton hasLatestRun={hasLatestRun} />
          </div>
        </div>
      </div>
    </form>
  );
}
