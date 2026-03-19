import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Fetch all non-custom exercises
  const allExercises: any[] = [];
  let from = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await supabase
      .from("exercise_library")
      .select("id, name, category")
      .eq("is_custom", false)
      .range(from, from + pageSize - 1);
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (!data || data.length === 0) break;
    allExercises.push(...data);
    if (data.length < pageSize) break;
    from += pageSize;
  }

  const toSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/[()]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  const formatCategory = (cat: string) =>
    cat
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join("-");

  let updated = 0;

  // Process in batches of 50
  const batchSize = 50;
  for (let i = 0; i < allExercises.length; i += batchSize) {
    const batch = allExercises.slice(i, i + batchSize);
    const promises = batch.map((ex) => {
      const slug = toSlug(ex.name);
      const category = ex.category ? formatCategory(ex.category.trim()) : "Bodyweight";
      const base = "https://api.musclewiki.com/stream/videos/branded/";

      const video_front_male = `${base}male-${category}-${slug}-front.mp4`;
      const video_side_male = `${base}male-${category}-${slug}-side.mp4`;
      const video_front_female = `${base}female-${category}-${slug}-front.mp4`;
      const video_side_female = `${base}female-${category}-${slug}-side.mp4`;

      console.log(`${ex.name} → ${video_front_male}`);

      return supabase
        .from("exercise_library")
        .update({ video_front_male, video_side_male, video_front_female, video_side_female })
        .eq("id", ex.id);
    });

    const results = await Promise.all(promises);
    for (const r of results) {
      if (!r.error) updated++;
    }
  }

  return new Response(
    JSON.stringify({ success: true, total: allExercises.length, updated }),
    { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
  );
});
