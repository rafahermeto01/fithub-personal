import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function fetchWithRetry(url: string, headers: Record<string, string>, retries = 2): Promise<Response> {
  for (let i = 0; i <= retries; i++) {
    const res = await fetch(url, { headers });
    if (res.ok || i === retries) return res;
    await new Promise((r) => setTimeout(r, 500 * (i + 1)));
  }
  throw new Error("Unreachable");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Auth check: require super-admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user || user.email !== "rafahermeto@hotmail.com") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const apiKey = Deno.env.get("MUSCLEWIKI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "MUSCLEWIKI_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const url = new URL(req.url);
    const pageSize = parseInt(url.searchParams.get("page_size") || "50");
    const maxTotal = parseInt(url.searchParams.get("max") || "2000");
    const apiHeaders = { "X-API-Key": apiKey };

    let offset = 0;
    let totalImported = 0;
    let apiTotal = 0;

    while (offset < maxTotal) {
      // Step 1: Get minimal list of exercise IDs
      const listUrl = `https://api.musclewiki.com/exercises?limit=${pageSize}&offset=${offset}`;
      console.log(`Fetching list: ${listUrl}`);

      const listResponse = await fetchWithRetry(listUrl, apiHeaders);
      if (!listResponse.ok) {
        const text = await listResponse.text();
        console.error(`List API error ${listResponse.status}: ${text}`);
        return new Response(
          JSON.stringify({ error: `API returned ${listResponse.status}`, details: text, imported: totalImported }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const listData = await listResponse.json();
      let minimalResults: any[];
      if (Array.isArray(listData)) {
        minimalResults = listData;
        apiTotal = apiTotal || listData.length;
      } else {
        apiTotal = listData.total || listData.count || apiTotal;
        minimalResults = listData.results || listData.exercises || listData.data || [];
      }

      console.log(`Got ${minimalResults.length} minimal results at offset ${offset}, total: ${apiTotal}`);
      if (minimalResults.length === 0) break;

      // Step 2: Fetch detailed data for each exercise (in batches of 10 for concurrency)
      const batchSize = 10;
      const rows: any[] = [];

      for (let i = 0; i < minimalResults.length; i += batchSize) {
        const batch = minimalResults.slice(i, i + batchSize);
        const detailPromises = batch.map(async (item: any) => {
          try {
            const detailUrl = `https://api.musclewiki.com/exercises/${item.id}`;
            const detailRes = await fetchWithRetry(detailUrl, apiHeaders);
            if (!detailRes.ok) {
              console.warn(`Detail fetch failed for ${item.id}: ${detailRes.status}`);
              await detailRes.text(); // consume body
              return null;
            }
            return await detailRes.json();
          } catch (e) {
            console.warn(`Detail fetch error for ${item.id}: ${e}`);
            return null;
          }
        });

        const detailedExercises = await Promise.all(detailPromises);

        for (const ex of detailedExercises) {
          if (!ex) continue;

          // Log first exercise for debugging
          if (totalImported === 0 && rows.length === 0) {
            console.log(`First detailed exercise keys: ${Object.keys(ex).join(", ")}`);
            console.log(`First detailed sample: ${JSON.stringify(ex).substring(0, 1000)}`);
          }

          // Handle target_muscles / primary_muscles
          let targetMuscles: string[] = [];
          if (Array.isArray(ex.primary_muscles)) {
            targetMuscles = ex.primary_muscles.map((m: any) => typeof m === "string" ? m : m.name || String(m));
          } else if (Array.isArray(ex.target_muscles)) {
            targetMuscles = ex.target_muscles.map((m: any) => typeof m === "string" ? m : m.name || String(m));
          }

          // Handle instructions/steps
          let instructions: string[] = [];
          if (Array.isArray(ex.steps)) {
            instructions = ex.steps.map((s: any) => typeof s === "string" ? s : s.text || s.description || String(s));
          } else if (Array.isArray(ex.instructions)) {
            instructions = ex.instructions.map((s: any) => typeof s === "string" ? s : String(s));
          }

          // Handle videos array format: [{url, angle, gender}, ...]
          let videoFrontMale: string | null = null;
          let videoSideMale: string | null = null;
          let videoFrontFemale: string | null = null;
          let videoSideFemale: string | null = null;

          if (Array.isArray(ex.videos)) {
            for (const v of ex.videos) {
              const url = v.url || null;
              if (!url) continue;
              if (v.gender === "male" && v.angle === "front") videoFrontMale = url;
              else if (v.gender === "male" && v.angle === "side") videoSideMale = url;
              else if (v.gender === "female" && v.angle === "front") videoFrontFemale = url;
              else if (v.gender === "female" && v.angle === "side") videoSideFemale = url;
            }
          }

          rows.push({
            external_id: ex.id,
            name: ex.name || "Unknown",
            category: ex.category || null,
            target_muscles: targetMuscles,
            difficulty: ex.difficulty || null,
            force_type: ex.force || ex.force_type || null,
            instructions,
            video_front_male: videoFrontMale,
            video_side_male: videoSideMale,
            video_front_female: videoFrontFemale,
            video_side_female: videoSideFemale,
            is_custom: false,
            created_by: null,
          });
        }
      }

      // Upsert batch
      if (rows.length > 0) {
        const { error } = await supabase
          .from("exercise_library")
          .upsert(rows, { onConflict: "external_id", ignoreDuplicates: false });

        if (error) {
          console.error("Upsert error:", error.message);
          return new Response(
            JSON.stringify({ error: error.message, imported: totalImported }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        totalImported += rows.length;
      }

      offset += pageSize;
      if (minimalResults.length < pageSize) break;
    }

    return new Response(
      JSON.stringify({ success: true, imported: totalImported, total: apiTotal }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Unexpected error:", err);
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
