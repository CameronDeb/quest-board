import type { QuestCategory } from "@/lib/database.types";

export const CATEGORY_LABELS: Record<QuestCategory, string> = {
  detailing: "Detailing",
  photography: "Photography",
  landscaping: "Landscaping",
  cleaning: "Cleaning",
  handyman: "Handyman",
  pet_care: "Pet Care",
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as QuestCategory[];
