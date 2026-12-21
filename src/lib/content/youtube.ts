const ID = /^[A-Za-z0-9_-]{11}$/;

export function toYouTubeId(input: string): string {
  const s = String(input).trim();
  if (ID.test(s)) return s;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    throw new Error(`無法辨識的 YouTube 連結: ${input}`);
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  let id: string | undefined;
  if (host === "youtu.be") {
    id = url.pathname.split("/")[1];
  } else if (host === "youtube.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "watch") id = url.searchParams.get("v") ?? undefined;
    else if (parts[0] === "shorts" || parts[0] === "embed") id = parts[1];
  }
  if (id && ID.test(id)) return id;
  throw new Error(`無法辨識的 YouTube 連結: ${input}`);
}
