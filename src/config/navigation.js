import {
  LayoutDashboard,
  CalendarDays,
  FileText,
  MessageSquare,
  NotebookTabs,
  Shirt,
  Images,
  Camera,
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
    name: "Gallery",
    href: "/gallery",
    icon: Camera,
  },
  {
    name: "Merchandise",
    href: "/merchandise/new",
    icon: Shirt,
  },
  {
    name: "Banners",
    href: "/banners",
    icon: Images,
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

export const mobileNavigation = mainNavigation.slice(0, 4).map((item) => ({
  ...item,
  name: item.name === "Merchandise" ? "Merch" : item.name,
}));
