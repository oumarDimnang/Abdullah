export interface RosterMember {
  fullName: string;
  email?: string;
}

export interface Team {
  _id: string;
  tournament: string;
  name: string;
  coachName?: string;
  roster: RosterMember[];
  image_url?: string | null;
  createdByModerator: string;
  createdAt: string;
  updatedAt: string;
}
