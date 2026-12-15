import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ShoppingBag,
  FileText,
  MessageSquare,
  Menu,
  NotebookTabs,
  Shirt,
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
    name: "Band Directory",
    href: "/artists",
    icon: NotebookTabs,
  },
  {
    name: "Merchandise",
    href: "/merchandise/new",
    icon: Shirt,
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

];
