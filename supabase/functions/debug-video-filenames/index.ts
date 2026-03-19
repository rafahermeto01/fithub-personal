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

  // Fetch all non-custom exercises, then pick first per category
  const { data: allExercises, error } = await supabase
    .from("exercise_library")
    .select("external_id, name, category, video_front_male")
    .eq("is_custom", false)
    .order("category")
    .order("name");

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  // DISTINCT ON emulation: pick first per category
  const seen = new Set<string>();
  const exercises: typeof allExercises = [];
  for (const ex of allExercises || []) {
    const cat = ex.category || "unknown";
    if (!seen.has(cat)) {
      seen.add(cat);
      exercises.push(ex);
    }
  }

  const apiKey = Deno.env.get("MUSCLEWIKI_API_KEY");
  const toSlug = (name: string) =>
    name.toLowerCase().replace(/[()]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  const formatCategory = (cat: string) =>
    cat.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("-");

  const results = [];

  for (const ex of exercises) {
    let realFilenames: string[] = [];

    if (ex.external_id && apiKey) {
      try {
        const res = await fetch(`https://api.musclewiki.com/exercises/${ex.external_id}`, {
          headers: { "X-API-Key": apiKey },
        });
        if (res.ok) {
          const detail = await res.json();
          realFilenames = (detail.videos || []).map((v: any) => v.url).filter(Boolean);
        } else {
          await res.text();
        }
      } catch (e) {
        console.error(`Failed for ${ex.name}: ${e}`);
      }
    }

    const slug = toSlug(ex.name);
    const category = ex.category ? formatCategory(ex.category.trim()) : "Bodyweight";
    const ourFilename = `https://api.musclewiki.com/stream/videos/branded/male-${category}-${slug}-front.mp4`;

    results.push({
      category: ex.category,
      name: ex.name,
      our_filename: ourFilename,
      our_current_db_value: ex.video_front_male,
      real_filenames: realFilenames,
    });
  }

  return new Response(JSON.stringify({ total_categories: results.length, results }, null, 2), {
    status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
  });
});
