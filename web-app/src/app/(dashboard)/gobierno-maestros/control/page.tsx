import { redirect } from "next/navigation";

export default function GobiernoMaestrosControlPage() {
  redirect("/cumplimiento?tab=fiscalidad");
}
