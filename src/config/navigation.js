import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ShoppingBag,
  FileText,
  MessageSquare,
  Menu,
} from "lucide-react";

export const mainNavigation = [
  {
    name: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Events",
    href: "/events",
    icon: CalendarDays,
  },
  {
    name: "Artists",
    href: "/artists",
    icon: Users,
  },
  {
    name: "Merchandise",
    href: "/merchandise",
    icon: ShoppingBag,
  },
  {
    name: "Applications",
    href: "/applications",
    icon: FileText,
  },
  {
    name: "Enquiries",
    href: "/enquiries",
    icon: MessageSquare,
  },
];

export const mobileNavigation = [
  ...mainNavigation.slice(0, 4).map((item) => ({
    ...item,
    name: item.name === "Merchandise" ? "Merch" : item.name,
  })),
  {
    name: "More",
    href: "/settings",
    icon: Menu,
  },
];
