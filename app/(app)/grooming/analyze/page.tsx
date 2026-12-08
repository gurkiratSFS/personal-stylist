import { redirect } from "next/navigation";

export default function GroomingAnalyzeRedirectPage() {
  redirect("/grooming?new=1");
}
