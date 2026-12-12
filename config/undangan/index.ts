// Daftar semua undangan. Undangan baru: import file-nya lalu tambahkan ke daftar di bawah.
import nadiaRaka from "./nadia-raka";

export const daftarUndangan = [nadiaRaka];

export function getInvitation(slug: string) {
  return daftarUndangan.find((u) => u.slug === slug) ?? null;
}
