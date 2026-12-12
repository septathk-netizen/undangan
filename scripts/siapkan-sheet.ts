// Menyiapkan Google Sheet sebuah undangan: buat tab RSVP, Ucapan, Tamu + judul kolom + rumus link tamu.
// Pakai:  npm run siapkan-sheet -- <slug>     (contoh: npm run siapkan-sheet -- nadia-raka)
// Aman dijalankan berulang: data yang sudah ada tidak dihapus.
import { getInvitation } from "../config/undangan";
import { range, sheetsApi } from "../lib/google";

const SITE_URL = (process.env.SITE_URL || "https://undangan-app-two.vercel.app").replace(/\/$/, "");
const DEFAULT_TABS = ["Sheet1", "Sheet 1", "Lembar1", "Lembar 1"];

const TABS: Record<string, string[]> = {
  RSVP: ["Waktu", "Nama", "WhatsApp", "Alamat/Perusahaan", "Jabatan", "Kehadiran"],
  Ucapan: ["Waktu", "Nama", "Alamat", "Ucapan", "Tampilkan (isi TIDAK untuk menyembunyikan)"],
  Tamu: ["Nama Tamu", "Dari (kosongkan = pakai default)", "Link Undangan (otomatis)"],
};

type Meta = { properties: { title: string }; sheets: { properties: { sheetId: number; title: string }; protectedRanges?: unknown[] }[] };

function explain(e: unknown): string {
  const status = (e as { response?: { status?: number } }).response?.status ?? (e as { status?: number }).status;
  if (status === 403) return "Robot tidak punya akses. Share sheet ke email robot (GOOGLE_SERVICE_ACCOUNT_EMAIL) sebagai Editor.";
  if (status === 404) return "Sheet tidak ditemukan. Cek lagi sheetId di file config.";
  return e instanceof Error ? e.message : String(e);
}

async function main() {
  const slug = process.argv[2];
  if (!slug) throw new Error("Tulis slug undangannya, contoh: npm run siapkan-sheet -- nadia-raka");
  const cfg = getInvitation(slug);
  if (!cfg) throw new Error(`Undangan "${slug}" tidak ada di config/undangan/index.ts`);
  if (!cfg.sheetId) throw new Error(`"sheetId" di config undangan ${slug} masih kosong.`);
  const id = cfg.sheetId;

  const getMeta = () => sheetsApi<Meta>(`${id}?fields=properties.title,sheets(properties(sheetId,title),protectedRanges)`);
  let meta = await getMeta();
  console.log(`Sheet: "${meta.properties.title}"`);

  const missing = Object.keys(TABS).filter((t) => !meta.sheets.some((s) => s.properties.title === t));
  const spare = meta.sheets.find((s) => DEFAULT_TABS.includes(s.properties.title));
  const requests: object[] = missing.map((title, i) =>
    i === 0 && spare
      ? { updateSheetProperties: { properties: { sheetId: spare.properties.sheetId, title }, fields: "title" } }
      : { addSheet: { properties: { title } } },
  );
  if (requests.length) {
    await sheetsApi(`${id}:batchUpdate`, "POST", { requests });
    console.log(`Tab dibuat: ${missing.join(", ")}`);
    meta = await getMeta();
  }

  for (const [tab, header] of Object.entries(TABS)) {
    await sheetsApi(`${id}/values/${range(tab, "A1")}?valueInputOption=RAW`, "PUT", { values: [header] });
  }
  const linkFormula =
    `=ARRAYFORMULA(IF(A2:A="",,"${SITE_URL}/${cfg.slug}?to="&ENCODEURL(A2:A)&IF(B2:B="",,"&from="&ENCODEURL(B2:B))))`;
  await sheetsApi(`${id}/values/${range("Tamu", "C2")}?valueInputOption=USER_ENTERED`, "PUT", { values: [[linkFormula]] });

  const format: object[] = [];
  for (const tab of Object.keys(TABS)) {
    const s = meta.sheets.find((x) => x.properties.title === tab)!;
    const sheetId = s.properties.sheetId;
    format.push(
      { updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 1 } }, fields: "gridProperties.frozenRowCount" } },
      { repeatCell: { range: { sheetId, startRowIndex: 0, endRowIndex: 1 }, cell: { userEnteredFormat: { textFormat: { bold: true } } }, fields: "userEnteredFormat.textFormat.bold" } },
      { autoResizeDimensions: { dimensions: { sheetId, dimension: "COLUMNS", startIndex: 0, endIndex: TABS[tab].length } } },
    );
    if (!s.protectedRanges?.length) {
      format.push({ addProtectedRange: { protectedRange: { range: { sheetId, startRowIndex: 0, endRowIndex: 1 }, description: "Judul kolom - jangan diubah", warningOnly: true } } });
    }
  }
  const tamu = meta.sheets.find((x) => x.properties.title === "Tamu")!;
  if (!tamu.protectedRanges?.length) {
    const sheetId = tamu.properties.sheetId;
    format.push({ addProtectedRange: { protectedRange: { range: { sheetId, startColumnIndex: 2, endColumnIndex: 3, startRowIndex: 1 }, description: "Link dibuat otomatis", warningOnly: true } } });
  }
  await sheetsApi(`${id}:batchUpdate`, "POST", { requests: format });

  console.log("Selesai. Tab RSVP, Ucapan, dan Tamu siap dipakai.");
  console.log(`Isi nama tamu di tab "Tamu" kolom A; link undangan muncul otomatis di kolom C (${SITE_URL}/${cfg.slug}?to=...).`);
}

main().catch((e) => {
  console.error("Gagal:", explain(e));
  process.exit(1);
});
