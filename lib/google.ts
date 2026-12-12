import { JWT } from "google-auth-library";

const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

export const googleReady = Boolean(email && key);

let client: JWT | null = null;

export async function sheetsApi<T = unknown>(path: string, method: "GET" | "POST" | "PUT" = "GET", data?: unknown): Promise<T> {
  if (!email || !key) throw new Error("Kredensial Google belum diisi (GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_PRIVATE_KEY).");
  client ??= new JWT({ email, key, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const res = await client.request<T>({ url: `https://sheets.googleapis.com/v4/spreadsheets/${path}`, method, data });
  return res.data;
}

export const range = (tab: string, cells: string) => encodeURIComponent(`'${tab}'!${cells}`);
