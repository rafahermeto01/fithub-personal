import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("MUSCLEWIKI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "MUSCLEWIKI_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const url = new URL(req.url);
    const pageSize = parseInt(url.searchParams.get("page_size") || "100");
    const maxTotal = parseInt(url.searchParams.get("max") || "200");

    let offset = 0;
    let totalImported = 0;
    let apiTotal = 0;

    while (offset < maxTotal) {
      const apiUrl = `https://api.musclewiki.com/exercises?limit=${pageSize}&offset=${offset}`;
      console.log(`Fetching: ${apiUrl}`);

      const response = await fetch(apiUrl, {
        headers: {
          "X-API-Key": apiKey,
        },
      });

      if (!response.ok) {
        const text = await response.text();
        console.error(`API error ${response.status}: ${text}`);
        return new Response(
          JSON.stringify({ error: `API returned ${response.status}`, details: text, imported: totalImported }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const data = await response.json();
      console.log(`Response keys: ${Object.keys(data).join(", ")}, isArray: ${Array.isArray(data)}`);

      // Handle response format
      let results: any[];
      if (Array.isArray(data)) {
        results = data;
        apiTotal = apiTotal || data.length;
      } else {
        apiTotal = data.total || data.count || apiTotal;
        results = data.results || data.exercises || data.data || [];
      }

      console.log(`Got ${results.length} results at offset ${offset}`);
      if (results.length === 0) break;

      // Log first exercise structure for debugging
      if (offset === 0 && results.length > 0) {
        console.log(`First exercise keys: ${Object.keys(results[0]).join(", ")}`);
        console.log(`First exercise sample: ${JSON.stringify(results[0]).substring(0, 500)}`);
      }

      // Map exercises to our schema
      const rows = results.map((ex: any) => {
        // Handle target_muscles - could be array of strings or objects
        let targetMuscles: string[] = [];
        if (Array.isArray(ex.target_muscles)) {
          targetMuscles = ex.target_muscles.map((m: any) => typeof m === "string" ? m : m.name || String(m));
        } else if (ex.target?.muscles_primary) {
          targetMuscles = ex.target.muscles_primary.map((m: any) => typeof m === "string" ? m : m.name || String(m));
        } else if (ex.muscles) {
          targetMuscles = (Array.isArray(ex.muscles) ? ex.muscles : [ex.muscles]).map((m: any) => typeof m === "string" ? m : m.name || String(m));
        }

        // Handle instructions/steps
        let instructions: string[] = [];
        if (Array.isArray(ex.steps)) {
          instructions = ex.steps.map((s: any) => typeof s === "string" ? s : s.text || s.description || String(s));
        } else if (Array.isArray(ex.instructions)) {
          instructions = ex.instructions.map((s: any) => typeof s === "string" ? s : String(s));
        }

        // Handle video filenames
        const videos = ex.videos || {};
        const maleVideos = videos.male || {};
        const femaleVideos = videos.female || {};

        return {
          external_id: ex.id,
          name: ex.name || "Unknown",
          category: ex.category || null,
          target_muscles: targetMuscles,
          difficulty: ex.difficulty || null,
          force_type: ex.force || ex.force_type || null,
          instructions,
          video_front_male: maleVideos.front || ex.video_front_male || null,
          video_side_male: maleVideos.side || ex.video_side_male || null,
          video_front_female: femaleVideos.front || ex.video_front_female || null,
          video_side_female: femaleVideos.side || ex.video_side_female || null,
          is_custom: false,
          created_by: null,
        };
      });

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
      offset += pageSize;

      if (results.length < pageSize) break;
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
