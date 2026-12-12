import { redirect } from "next/navigation";
import { daftarUndangan } from "@/config/undangan";

export default function Home() {
  redirect(`/${daftarUndangan[0].slug}`);
}
