import type { QuestCategory } from "@/lib/database.types";

// Placeholder board data (from the design reference) shown until a Supabase
// project is connected. Amounts are integer cents, like everywhere else.
export interface BoardQuest {
  id: string;
  title: string;
  category: QuestCategory;
  description: string;
  budget_cents: number;
  loc: string;
  postedHoursAgo: number;
}

export const SEED_QUESTS: BoardQuest[] = [
  {
    id: "seed-1",
    title: "Full Interior Detail — Family SUV",
    category: "detailing",
    description:
      "Three kids, one dog, zero mercy. Seats shampooed, carpets extracted, and the mystery smell banished.",
    budget_cents: 18000,
    loc: "Midtown",
    postedHoursAgo: 2,
  },
  {
    id: "seed-2",
    title: "Engagement Photos at Gates Pass",
    category: "photography",
    description:
      "Golden hour session, roughly 90 minutes. Want 30+ edited shots for save-the-dates.",
    budget_cents: 35000,
    loc: "West Side",
    postedHoursAgo: 5,
  },
  {
    id: "seed-3",
    title: "Desert Landscaping Refresh",
    category: "landscaping",
    description:
      "Front yard gravel re-leveled, two ocotillos planted, drip line checked before summer.",
    budget_cents: 42000,
    loc: "Oro Valley",
    postedHoursAgo: 8,
  },
  {
    id: "seed-4",
    title: "Move-Out Deep Clean, 2BR Apartment",
    category: "cleaning",
    description:
      "Need the full deposit back. Oven, baseboards, blinds — the landlord checks everything.",
    budget_cents: 22000,
    loc: "Campus Area",
    postedHoursAgo: 12,
  },
  {
    id: "seed-5",
    title: "Ceramic Coat My Weekend Car",
    category: "detailing",
    description:
      "Paint correction plus ceramic coating on a well-kept coupe. Garage kept, single stage OK.",
    budget_cents: 60000,
    loc: "Foothills",
    postedHoursAgo: 20,
  },
  {
    id: "seed-6",
    title: "Product Photos for Etsy Shop",
    category: "photography",
    description:
      "About 25 handmade candles shot on white and lifestyle backgrounds. Files ready for listings.",
    budget_cents: 16000,
    loc: "Remote drop-off",
    postedHoursAgo: 26,
  },
  {
    id: "seed-7",
    title: "Hang Floating Shelves + Fix Door",
    category: "handyman",
    description:
      "Four shelves into drywall with anchors, and a bedroom door that won't latch anymore.",
    budget_cents: 9500,
    loc: "East Side",
    postedHoursAgo: 30,
  },
  {
    id: "seed-8",
    title: "Dog Walking, Weekday Afternoons",
    category: "pet_care",
    description:
      "Energetic heeler mix needs 45-minute walks Mon–Thu while I'm on campus. Recurring quest.",
    budget_cents: 8000,
    loc: "Sam Hughes",
    postedHoursAgo: 33,
  },
  {
    id: "seed-9",
    title: "Headshots for Small Team of 6",
    category: "photography",
    description:
      "Clean, consistent headshots for our website. One location, one afternoon, quick turnaround.",
    budget_cents: 28000,
    loc: "Downtown",
    postedHoursAgo: 41,
  },
];
