import { CAMPUSES, GRADES } from "@/lib/constants";

const CAMPUS_LABELS: Record<(typeof CAMPUSES)[number], string> = {
  "Main Campus": "主校区",
  "East Campus": "东校区",
  "West Campus": "西校区",
  "New Campus": "新校区",
};

const GRADE_LABELS: Record<(typeof GRADES)[number], string> = {
  Freshman: "大一",
  Sophomore: "大二",
  Junior: "大三",
  Senior: "大四",
  Graduate: "研究生",
};

export function getCampusDisplayLabel(campus: string) {
  return CAMPUS_LABELS[campus as keyof typeof CAMPUS_LABELS] ?? campus;
}

export function getGradeDisplayLabel(grade: string) {
  return GRADE_LABELS[grade as keyof typeof GRADE_LABELS] ?? grade;
}
