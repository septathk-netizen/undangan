import { cacheLife, cacheTag } from "next/cache";
import { googleReady, range, sheetsApi } from "@/lib/google";

export const SHEETS_DISABLED_MESSAGE = "Form belum aktif: Google Sheet undangan ini belum tersambung. Hubungi pemilik undangan.";

export const sheetsReady = (sheetId: string) => googleReady && Boolean(sheetId);
export const wishesTag = (sheetId: string) => `ucapan-${sheetId}`;

export const nowWib = () =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date());

export async function appendRow(sheetId: string, tab: string, values: string[]) {
  await sheetsApi(`${sheetId}/values/${range(tab, "A1")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, "POST", { values: [values] });
}

export type Wish = { id: string; fullName: string; message: string };

export async function readWishes(sheetId: string): Promise<Wish[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(wishesTag(sheetId));
  if (!sheetsReady(sheetId)) return [];
  try {
    const res = await sheetsApi<{ values?: string[][] }>(`${sheetId}/values/${range("Ucapan", "A2:E")}`);
    return (res.values ?? [])
      .map((r, i) => ({ id: `ucapan-${i}`, fullName: r[1] ?? "", message: r[3] ?? "", hidden: (r[4] ?? "").trim().toUpperCase() === "TIDAK" }))
      .filter((w) => !w.hidden && w.fullName && w.message)
      .reverse()
      .slice(0, 30)
      .map(({ id, fullName, message }) => ({ id, fullName, message }));
  } catch {
    return [];
  }
}
