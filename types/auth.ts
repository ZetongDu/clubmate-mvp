export type UserRole = "student" | "organizer";

export type SessionUser = {
  id: string;
  name: string;
  phone: string;
  campus: string;
  grade: string;
  role: UserRole;
};

export type StartFormFields = {
  name: string;
  phone: string;
  campus: string;
  grade: string;
};

export type AuthActionState = {
  message?: string;
  fields?: Partial<StartFormFields>;
};
