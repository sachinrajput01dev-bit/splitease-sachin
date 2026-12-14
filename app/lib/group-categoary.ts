import { Plane, House, Users, PartyPopper, CalendarDays, Layers, type LucideIcon } from "lucide-react";

export const GROUP_CATEGORIES = ["trip", "hostel", "flatmates", "party", "college", "general"] as const;
export type GroupCategoryId = (typeof GROUP_CATEGORIES)[number];

export const groupCategories: { id: GroupCategoryId; label: string; icon: LucideIcon }[] = [
  { id: "trip", label: "Trip & Travel", icon: Plane },
  { id: "hostel", label: "Hostel Room", icon: House },
  { id: "flatmates", label: "Flatmates", icon: Users },
  { id: "party", label: "Party / Event", icon: PartyPopper },
  { id: "college", label: "College Fest", icon: CalendarDays },
  { id: "general", label: "General / Other", icon: Layers },
];