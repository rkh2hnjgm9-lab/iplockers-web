import Link from "next/link";
import Section from "@/components/Section";
import { routePath } from "@/lib/routes";

type Item = { slug: string; title: string };

const BLOCKS: { key: string; label: string; desc: string }[] = [
  { key: "school.dance", label: "舞蹈課程", desc: "各舞種課程介紹" },
  { key: "school.training", label: "體能訓練", desc: "一對一、一對二與小班團課" },
  { key: "school.workshops", label: "研習講座", desc: "不定期的專題研習" },
  { key: "school.coaches", label: "師資", desc: "認識我們的教練" },
  { key: "school.faq", label: "常見問題", desc: "上課前你可能想知道的事" },
  { key: "school.rental", label: "場地租借", desc: "舞蹈、體能、拍攝與活動場地" },
  { key: "school.location", label: "交通位置", desc: "地址、交通方式與地圖" },
];

/** Each block renders only when its key is built (visibility = key -> isBuilt). */
export default function SchoolBlocks({
  visibility, dance = [], workshops = [],
}: { visibility: Record<string, boolean>; dance?: Item[]; workshops?: Item[] }) {
  const sub = (key: string): Item[] => (key === "school.dance" ? dance : key === "school.workshops" ? workshops : []);
  return (
    <Section eyebrow="IP LOCKERS TRAINING SKOOL">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {BLOCKS.filter((b) => visibility[b.key]).map((b) => {
          const subs = sub(b.key).filter((s) => visibility[`${b.key}.${s.slug}`] !== false);
          return (
            <div key={b.key} data-testid={`block-${b.key}`} className="rounded border border-gray-line bg-panel p-6">
              <h2 className="text-xl font-bold">
                <Link href={routePath(b.key, "zh")!}>{b.label}</Link>
              </h2>
              <p className="mt-2 text-sm text-gray">{b.desc}</p>
              {subs.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm">
                  {subs.map((s) => (
                    <li key={s.slug}><Link href={routePath(`${b.key}.${s.slug}`, "zh")!}>{s.title}</Link></li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
