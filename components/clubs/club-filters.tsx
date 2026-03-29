import Link from "next/link";
import { APP_ROUTES } from "@/lib/constants";
import {
  getCampusLabel,
  getThresholdLevelLabel,
  getTimeCommitmentLabel,
} from "@/lib/clubs";
import type { ClubFilterOptions, ClubFilters } from "@/types/clubs";

type ClubFiltersProps = {
  filters: ClubFilters;
  options: ClubFilterOptions;
};

export function ClubFilters({ filters, options }: ClubFiltersProps) {
  return (
    <form
      method="GET"
      className="rounded-[28px] border border-border bg-card p-4 shadow-[0_18px_40px_rgba(28,25,23,0.06)]"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="q" className="text-sm font-medium text-foreground">
            搜索社团
          </label>
          <input
            id="q"
            name="q"
            defaultValue={filters.q}
            placeholder="搜索名称、标签或社团关键词"
            className="h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none transition focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label
              htmlFor="category"
              className="text-sm font-medium text-foreground"
            >
              类别
            </label>
            <select
              id="category"
              name="category"
              defaultValue={filters.category}
              className="h-11 w-full rounded-2xl border border-border bg-background px-3 text-sm outline-none transition focus:border-accent"
            >
              <option value="">全部类别</option>
              {options.categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="campus" className="text-sm font-medium text-foreground">
              校区
            </label>
            <select
              id="campus"
              name="campus"
              defaultValue={filters.campus}
              className="h-11 w-full rounded-2xl border border-border bg-background px-3 text-sm outline-none transition focus:border-accent"
            >
              <option value="">全部校区</option>
              {options.campuses.map((campus) => (
                <option key={campus} value={campus}>
                  {getCampusLabel(campus)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="time" className="text-sm font-medium text-foreground">
              时间投入
            </label>
            <select
              id="time"
              name="time"
              defaultValue={filters.time}
              className="h-11 w-full rounded-2xl border border-border bg-background px-3 text-sm outline-none transition focus:border-accent"
            >
              <option value="">全部强度</option>
              {options.times.map((time) => (
                <option key={time} value={time}>
                  {getTimeCommitmentLabel(time)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="threshold"
              className="text-sm font-medium text-foreground"
            >
              加入门槛
            </label>
            <select
              id="threshold"
              name="threshold"
              defaultValue={filters.threshold}
              className="h-11 w-full rounded-2xl border border-border bg-background px-3 text-sm outline-none transition focus:border-accent"
            >
              <option value="">全部门槛</option>
              {options.thresholds.map((threshold) => (
                <option key={threshold} value={threshold}>
                  {getThresholdLevelLabel(threshold)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-2xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:opacity-95"
          >
            搜索并筛选
          </button>

          <Link
            href={APP_ROUTES.clubs}
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
          >
            清空
          </Link>
        </div>
      </div>
    </form>
  );
}
