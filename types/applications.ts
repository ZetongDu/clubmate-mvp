export type ApplicationStatus =
  | "applied"
  | "interviewing"
  | "accepted"
  | "rejected";

export type ApplicationRecord = {
  id: string;
  user_id: string;
  club_id: string;
  status: ApplicationStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type ApplicationWithClub = {
  id: string;
  club_id: string;
  status: ApplicationStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
  club: {
    id: string;
    name: string;
    slug: string;
    category: string;
    campus: string;
    short_description: string;
  };
};
