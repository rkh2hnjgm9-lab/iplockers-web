import { z } from "zod";
import { toYouTubeId } from "./youtube";
import { isSafeHref } from "./markdown";

export type Bilingual = { zh: string; en: string };

const str = z.string().min(1);
export const bilingual = z.object({ zh: str, en: str }).strict();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "需為 YYYY-MM-DD");
const image = str.optional();
const safeStr = str.refine(isSafeHref, "連結不安全（只允許 http(s)/mailto/tel/站內路徑）");
const link = safeStr.optional();

export const siteSchema = z
  .object({
    name: str,
    address: bilingual,
    phone: str,
    email: str,
    registration: bilingual,
    social: z
      .object({ instagram: safeStr, youtube: safeStr, line: safeStr })
      .strict(),
  })
  .strict();
export type Site = z.infer<typeof siteSchema>;

export const videoSchema = z
  .object({
    title: bilingual,
    youtube: z.string().transform((v, ctx) => {
      try {
        return toYouTubeId(v);
      } catch {
        ctx.addIssue({ code: "custom", message: "無法辨識的 YouTube 連結或 ID" });
        return z.NEVER;
      }
    }),
    date,
    category: z.enum(["battle", "event", "performance"]),
  })
  .strict();
export type Video = z.infer<typeof videoSchema>;

export const milestoneSchema = z
  .object({ date: str, title: bilingual, description: bilingual.optional(), image })
  .strict();
export type Milestone = z.infer<typeof milestoneSchema>;

export const achievementSchema = z
  .object({ date: str, title: bilingual, description: bilingual.optional() })
  .strict();
export type Achievement = z.infer<typeof achievementSchema>;

export const announcementSchema = z
  .object({ date, title: bilingual, body: bilingual, link })
  .strict();
export type Announcement = z.infer<typeof announcementSchema>;

export const funkdationSchema = z
  .object({
    title: bilingual,
    description: bilingual,
    link,
    image,
    /** key/value rows of the event panel (date, venue, tickets...) */
    details: z.array(z.object({ k: bilingual, v: bilingual }).strict()).optional(),
    /** per-edition growth bars; value is a percentage (max 100) */
    editions: z
      .array(z.object({ label: bilingual, stats: bilingual, value: z.number().min(0).max(100) }).strict())
      .optional(),
  })
  .strict();
export type Funkdation = z.infer<typeof funkdationSchema>;

export const schoolPageMetaSchema = z
  .object({ title: str, description: str, image })
  .strict();
export type SchoolPage = {
  slug: string;
  title: string;
  description: string;
  body: string;
  image?: string;
};

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "需為 HH:MM");
export const workshopMetaSchema = z
  .object({
    title: str,
    description: str,
    image,
    date: date.optional(),
    startTime: hhmm.optional(),
    endTime: hhmm.optional(),
    price: z.number().nonnegative().optional(),
    link,
  })
  .strict();
export type Workshop = SchoolPage & {
  date?: string;
  startTime?: string;
  endTime?: string;
  price?: number;
  link?: string;
};

export const coachSchema = z
  .object({ name: str, title: str, bio: str, image })
  .strict();
export type Coach = z.infer<typeof coachSchema>;

export const faqSchema = z.object({ q: str, a: str }).strict();
export type FaqItem = z.infer<typeof faqSchema>;

export const visibilitySchema = z.record(z.string(), z.enum(["hidden", "noindex", "public"]));
export type Visibility = z.infer<typeof visibilitySchema>;

export type TeamPageKey = "home" | "about" | "highlights" | "funkdation" | "contact" | "training";
export const TEAM_PAGE_KEYS: TeamPageKey[] = [
  "home", "about", "highlights", "funkdation", "contact", "training",
];
export type BilingualMarkdown = { zh: string; en: string };
