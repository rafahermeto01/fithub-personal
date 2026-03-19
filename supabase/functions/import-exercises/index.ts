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
    const rapidApiKey = Deno.env.get("RAPIDAPI_KEY");
    if (!rapidApiKey) {
      return new Response(
        JSON.stringify({ error: "RAPIDAPI_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse optional params: limit per page, max total
    const url = new URL(req.url);
    const pageSize = parseInt(url.searchParams.get("page_size") || "100");
    const maxTotal = parseInt(url.searchParams.get("max") || "200");

    let offset = 0;
    let totalImported = 0;
    let apiTotal = 0;

    while (offset < maxTotal) {
      const apiUrl = `https://musclewiki-api.p.rapidapi.com/exercises?limit=${pageSize}&offset=${offset}`;
      console.log(`Fetching: ${apiUrl}`);
      console.log(`RAPIDAPI_KEY present: ${!!rapidApiKey}, length: ${rapidApiKey?.length}`);

      const response = await fetch(apiUrl, {
        headers: {
          "X-RapidAPI-Key": rapidApiKey,
          "X-RapidAPI-Host": "musclewiki-api.p.rapidapi.com",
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
      console.log(`API response keys: ${Object.keys(data).join(", ")}, type: ${typeof data}, isArray: ${Array.isArray(data)}`);
      
      // Handle both { results: [...], total } and direct array responses
      let results: any[];
      if (Array.isArray(data)) {
        results = data;
        apiTotal = data.length;
      } else {
        apiTotal = data.total || data.count || apiTotal;
        results = data.results || data.exercises || data.data || [];
      }
      console.log(`Got ${results.length} results, apiTotal: ${apiTotal}`);

      if (results.length === 0) break;

      // Map exercises to our schema
      const rows = results.map((ex: any) => ({
        external_id: ex.id,
        name: ex.name || "Unknown",
        category: ex.category || null,
        target_muscles: Array.isArray(ex.target_muscles)
          ? ex.target_muscles.map((m: any) => (typeof m === "string" ? m : m.name || String(m)))
          : ex.target?.muscles_primary?.map((m: any) => m.name) || [],
        difficulty: ex.difficulty || null,
        force_type: ex.force || ex.force_type || null,
        instructions: Array.isArray(ex.steps)
          ? ex.steps.map((s: any) => (typeof s === "string" ? s : s.text || String(s)))
          : Array.isArray(ex.instructions)
          ? ex.instructions
          : [],
        video_front_male: ex.videos?.male?.front || ex.video_front_male || null,
        video_side_male: ex.videos?.male?.side || ex.video_side_male || null,
        video_front_female: ex.videos?.female?.front || ex.video_front_female || null,
        video_side_female: ex.videos?.female?.side || ex.video_side_female || null,
        is_custom: false,
        created_by: null,
      }));

      // Upsert by external_id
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

      // If we got fewer results than page size, we're done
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
