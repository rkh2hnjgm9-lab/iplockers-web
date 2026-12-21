import Link from "next/link";
import RootHtml from "./root-html";

export default function GlobalNotFound() {
  return (
    <RootHtml lang="zh-Hant">
      <main className="mx-auto max-w-[1180px] px-6 py-24">
        <h1 className="font-display text-5xl">404</h1>
        <p className="mt-4">找不到這個頁面。</p>
        <Link href="/" className="mt-6 inline-block text-brand-ink underline">
          回到首頁
        </Link>
      </main>
    </RootHtml>
  );
}
