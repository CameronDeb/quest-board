// Hand-written to match guildwork_schema.sql. Once a Supabase project is
// connected, regenerate with:
//   npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts

export type UserRole = "client" | "business";

export type BusinessStatus = "pending" | "approved" | "suspended";

export type QuestStatus =
  | "open"
  | "claimed"
  | "in_progress"
  | "pending_approval"
  | "completed"
  | "cancelled";

export type QuestCategory =
  | "detailing"
  | "photography"
  | "landscaping"
  | "cleaning"
  | "handyman"
  | "pet_care";

export type Profile = {
  id: string;
  role: UserRole;
  display_name: string;
  created_at: string;
}

export type Business = {
  id: string;
  profile_id: string;
  business_name: string;
  status: BusinessStatus;
  categories: QuestCategory[];
  service_zips: string[];
  stripe_account_id: string | null;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  created_at: string;
}

export type Quest = {
  id: string;
  client_id: string;
  business_id: string | null;
  title: string;
  category: QuestCategory;
  description: string;
  budget_cents: number;
  zip: string;
  status: QuestStatus;
  payment_intent_id: string | null;
  transfer_id: string | null;
  refund_id: string | null;
  claimed_at: string | null;
  work_started_at: string | null;
  client_approved_at: string | null;
  business_approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export type Message = {
  id: string;
  quest_id: string;
  sender_id: string;
  body: string;
  flagged: boolean;
  created_at: string;
}

// Aggregate row from the business_leaderboard view (RLS-bypassing,
// aggregate-only by design).
export type LeaderboardEntry = {
  id: string;
  business_name: string;
  jobs_claimed: number;
  jobs_completed: number;
  avg_rating: number | null;
  review_count: number;
};

export type Review = {
  id: string;
  quest_id: string;
  reviewer_id: string;
  rating: number;
  body: string;
  created_at: string;
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & Pick<Profile, "id">;
        Update: Partial<Profile>;
        Relationships: [];
      };
      businesses: {
        Row: Business;
        Insert: Partial<Business> &
          Pick<Business, "profile_id" | "business_name">;
        Update: Partial<Business>;
        Relationships: [];
      };
      quests: {
        Row: Quest;
        Insert: Partial<Quest> &
          Pick<Quest, "client_id" | "title" | "category" | "budget_cents" | "zip">;
        Update: Partial<Quest>;
        Relationships: [];
      };
      messages: {
        Row: Message;
        Insert: Partial<Message> &
          Pick<Message, "quest_id" | "sender_id" | "body">;
        Update: Partial<Message>;
        Relationships: [];
      };
      reviews: {
        Row: Review;
        Insert: Partial<Review> &
          Pick<Review, "quest_id" | "reviewer_id" | "rating">;
        Update: Partial<Review>;
        Relationships: [];
      };
    };
    Views: {
      business_leaderboard: {
        Row: LeaderboardEntry;
        Relationships: [];
      };
    };
    Functions: {
      is_quest_participant: {
        Args: { q_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      business_status: BusinessStatus;
      quest_status: QuestStatus;
      quest_category: QuestCategory;
    };
    CompositeTypes: Record<string, never>;
  };
}
