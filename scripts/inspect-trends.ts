import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  const envPath = resolve(process.cwd(), ".env");
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

async function main() {
  loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SECRET_KEY!;
  const supabase = createClient(url, key);

  const { data, error } = await supabase
    .from("trends")
    .select("id, title, category, provider, region, published_at, is_active")
    .eq("is_active", true)
    .order("published_at", { ascending: false });

  if (error) throw error;

  const byCategory: Record<string, number> = {};
  for (const row of data ?? []) {
    byCategory[row.category] = (byCategory[row.category] ?? 0) + 1;
  }

  console.log("activeTotal", data?.length ?? 0);
  console.log("byCategory", byCategory);
  console.log(
    "sampleByCategory",
    Object.fromEntries(
      Object.keys(byCategory).map((cat) => [
        cat,
        (data ?? [])
          .filter((r) => r.category === cat)
          .slice(0, 3)
          .map((r) => r.title.slice(0, 70)),
      ]),
    ),
  );

  const { data: styles } = await supabase
    .from("style_profiles")
    .select("preferred_styles, fashion_categories")
    .limit(5);
  console.log("styleHintsSample", styles);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
