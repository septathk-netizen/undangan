import { JWT } from "google-auth-library";

const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim().replace(/^["']|["'],?$/g, "").trim();

function cleanKey(raw: string | undefined) {
  if (!raw) return undefined;
  const body = raw.trim().replace(/^["']+/, "").replace(/["']+,?$/, "").replace(/\\n/g, "\n").trim();
  const m = body.match(/-----BEGIN PRIVATE KEY-----[\s\S]*?-----END PRIVATE KEY-----/);
  if (!m) {
    console.error("GOOGLE_PRIVATE_KEY tidak berbentuk kunci PEM (harus diawali -----BEGIN PRIVATE KEY----- dan diakhiri -----END PRIVATE KEY-----).");
    return undefined;
  }
  return m[0] + "\n";
}

const key = cleanKey(process.env.GOOGLE_PRIVATE_KEY);

export const googleReady = Boolean(email && key);

let client: JWT | null = null;

export async function sheetsApi<T = unknown>(path: string, method: "GET" | "POST" | "PUT" = "GET", data?: unknown): Promise<T> {
  if (!email || !key) throw new Error("Kredensial Google belum diisi atau salah format (GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_PRIVATE_KEY).");
  client ??= new JWT({ email, key, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const res = await client.request<T>({ url: `https://sheets.googleapis.com/v4/spreadsheets/${path}`, method, data });
  return res.data;
}

export const range = (tab: string, cells: string) => encodeURIComponent(`'${tab}'!${cells}`);
