import { loadSchool } from "./content/load";

export type RouteEntry = { key: string; zh: string; en?: string; group?: boolean };

const team = (key: string, sub: string): RouteEntry => ({
  key, zh: `/team/${sub}`.replace(/\/$/, "") + "/", en: `/en/team/${sub}`.replace(/\/$/, "") + "/",
});

const FIXED: RouteEntry[] = [
  { key: "home", zh: "/" },
  team("team", ""),
  team("team.about", "about"),
  team("team.highlights", "highlights"),
  team("team.funkdation", "funkdation"),
  team("team.contact", "contact"),
  team("team.training", "training"),
  team("team.announcements", "announcements"),
  { key: "school", zh: "/school/" },
  { key: "school.dance", zh: "/school/dance/", group: true },
  { key: "school.training", zh: "/school/training/" },
  { key: "school.training.group", zh: "/school/training/group/" },
  { key: "school.training.private", zh: "/school/training/private/" },
  { key: "school.workshops", zh: "/school/workshops/", group: true },
  { key: "school.rental", zh: "/school/rental/" },
  { key: "school.coaches", zh: "/school/coaches/" },
  { key: "school.faq", zh: "/school/faq/" },
  { key: "school.location", zh: "/school/location/" },
];

/** The single route list: fixed pages + dance styles + workshops enumerated from content. */
export function allRoutes(): RouteEntry[] {
  const school = loadSchool();
  return [
    ...FIXED,
    ...school.dance.map((d) => ({ key: `school.dance.${d.slug}`, zh: `/school/dance/${d.slug}/` })),
    ...school.workshops.map((w) => ({ key: `school.workshops.${w.slug}`, zh: `/school/workshops/${w.slug}/` })),
  ];
}

export function routePath(key: string, lang: "zh" | "en"): string | undefined {
  const r = allRoutes().find((x) => x.key === key);
  return r ? r[lang] : undefined;
}
