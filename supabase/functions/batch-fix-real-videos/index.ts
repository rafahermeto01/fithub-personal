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

  const apiKey = Deno.env.get("MUSCLEWIKI_API_KEY");
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "MUSCLEWIKI_API_KEY not configured" }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  const url = new URL(req.url);
  const offset = parseInt(url.searchParams.get("offset") || "0");
  const batchSize = parseInt(url.searchParams.get("batch_size") || "50");

  // Get total count
  const { count: totalCount } = await supabase
    .from("exercise_library")
    .select("id", { count: "exact", head: true })
    .eq("is_custom", false);

  // Fetch batch
  const { data: exercises, error: fetchError } = await supabase
    .from("exercise_library")
    .select("id, external_id, name")
    .eq("is_custom", false)
    .order("external_id")
    .range(offset, offset + batchSize - 1);

  if (fetchError) {
    return new Response(JSON.stringify({ error: fetchError.message }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  if (!exercises || exercises.length === 0) {
    return new Response(JSON.stringify({ updated: 0, offset, remaining: 0, errors: [], done: true }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  let updated = 0;
  const errors: string[] = [];

  // Process in sub-batches of 10 for API concurrency
  for (let i = 0; i < exercises.length; i += 10) {
    const batch = exercises.slice(i, i + 10);
    const promises = batch.map(async (ex) => {
      if (!ex.external_id) {
        return;
      }
      try {
        const res = await fetch(`https://api.musclewiki.com/exercises/${ex.external_id}`, {
          headers: { "X-API-Key": apiKey },
        });
        if (!res.ok) {
          await res.text();
          errors.push(`${ex.name}: API ${res.status}`);
          return;
        }
        const detail = await res.json();
        const videos: { url: string; gender?: string; angle?: string }[] = detail.videos || [];
        if (videos.length === 0) return;

        const urls = videos.map((v) => v.url).filter(Boolean);
        if (urls.length === 0) return;

        let video_front_male: string | null = null;
        let video_side_male: string | null = null;
        let video_front_female: string | null = null;
        let video_side_female: string | null = null;

        for (const v of videos) {
          const u = v.url;
          if (!u) continue;
          // Use structured fields if available
          if (v.gender && v.angle) {
            if (v.gender === "male" && v.angle === "front") video_front_male = u;
            else if (v.gender === "male" && v.angle === "side") video_side_male = u;
            else if (v.gender === "female" && v.angle === "front") video_front_female = u;
            else if (v.gender === "female" && v.angle === "side") video_side_female = u;
          } else {
            // Fallback: parse from URL
            const lower = u.toLowerCase();
            const isFemale = lower.includes("female");
            const isFront = lower.includes("front");
            const isSide = lower.includes("side");
            if (isFemale && isFront) video_front_female = u;
            else if (isFemale && isSide) video_side_female = u;
            else if (!isFemale && isFront) video_front_male = u;
            else if (!isFemale && isSide) video_side_male = u;
          }
        }

        const updateData: Record<string, string> = {};
        if (video_front_male) updateData.video_front_male = video_front_male;
        if (video_side_male) updateData.video_side_male = video_side_male;
        if (video_front_female) updateData.video_front_female = video_front_female;
        if (video_side_female) updateData.video_side_female = video_side_female;

        if (Object.keys(updateData).length === 0) return;

        const { error: updateError } = await supabase
          .from("exercise_library")
          .update(updateData)
          .eq("id", ex.id);

        if (updateError) {
          errors.push(`${ex.name}: DB ${updateError.message}`);
        } else {
          updated++;
        }
      } catch (e) {
        errors.push(`${ex.name}: ${e}`);
      }
    });
    await Promise.all(promises);
  }

  const nextOffset = offset + exercises.length;
  const remaining = Math.max(0, (totalCount || 0) - nextOffset);

  return new Response(
    JSON.stringify({ updated, offset: nextOffset, remaining, errors, done: remaining === 0 }),
    { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
  );
});
