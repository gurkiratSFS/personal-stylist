import { redirect } from "next/navigation";

export default function ColorAnalyzeRedirectPage() {
  redirect("/color?new=1");
}
