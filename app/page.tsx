import { redirect } from "next/navigation";
import { invitation } from "@/config/invitation";

export default function Home() {
  redirect(`/${invitation.slug}`);
}
