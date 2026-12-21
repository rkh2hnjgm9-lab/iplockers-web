/** Single table: content file (relative to content root) -> visibility key + parser kind. */
export type Kind =
  | "videos" | "milestones" | "achievements" | "announcements" | "funkdation"
  | "teamPage" | "schoolPage" | "workshop" | "coaches" | "faq";

export type Rule = { re: RegExp; key: (m: RegExpExecArray) => string; kind: Kind };

export const RULES: Rule[] = [
  { re: /^team\/videos\.yaml$/, key: () => "team.highlights", kind: "videos" },
  { re: /^team\/milestones\.yaml$/, key: () => "team.highlights", kind: "milestones" },
  { re: /^team\/achievements\.yaml$/, key: () => "team.highlights", kind: "achievements" },
  { re: /^team\/announcements\.yaml$/, key: () => "team.announcements", kind: "announcements" },
  { re: /^team\/funkdation\.yaml$/, key: () => "team.funkdation", kind: "funkdation" },
  {
    re: /^team\/pages\/(home|about|highlights|funkdation|contact|training)\.(zh|en)\.md$/,
    key: (m) => (m[1] === "home" ? "team" : `team.${m[1]}`),
    kind: "teamPage",
  },
  { re: /^school\/dance\/([a-z0-9-]+)\.md$/, key: (m) => `school.dance.${m[1]}`, kind: "schoolPage" },
  {
    re: /^school\/training\/(overview|group|private)\.md$/,
    key: (m) => (m[1] === "overview" ? "school.training" : `school.training.${m[1]}`),
    kind: "schoolPage",
  },
  { re: /^school\/workshops\/([a-z0-9-]+)\.md$/, key: (m) => `school.workshops.${m[1]}`, kind: "workshop" },
  { re: /^school\/rental\.md$/, key: () => "school.rental", kind: "schoolPage" },
  { re: /^school\/location\.md$/, key: () => "school.location", kind: "schoolPage" },
  { re: /^school\/coaches\.yaml$/, key: () => "school.coaches", kind: "coaches" },
  { re: /^school\/faq\.yaml$/, key: () => "school.faq", kind: "faq" },
];

export function classify(rel: string): { key: string; kind: Kind } | null {
  for (const r of RULES) {
    const m = r.re.exec(rel);
    if (m) return { key: r.key(m), kind: r.kind };
  }
  return null;
}

const page = (k: string) => [`team/pages/${k}.zh.md`, `team/pages/${k}.en.md`];

/** Files that must exist when the key is not hidden. */
export const REQUIRED: Record<string, string[]> = {
  team: page("home"),
  "team.about": page("about"),
  "team.highlights": [...page("highlights"), "team/videos.yaml", "team/milestones.yaml", "team/achievements.yaml"],
  "team.funkdation": [...page("funkdation"), "team/funkdation.yaml"],
  "team.contact": page("contact"),
  "team.training": page("training"),
  "school.training": ["school/training/overview.md"],
  "school.training.group": ["school/training/group.md"],
  "school.training.private": ["school/training/private.md"],
  "school.rental": ["school/rental.md"],
  "school.location": ["school/location.md"],
  "school.coaches": ["school/coaches.yaml"],
  "school.faq": ["school/faq.yaml"],
};
