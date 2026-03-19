const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, range",
  "Access-Control-Expose-Headers": "Content-Range, Accept-Ranges, Content-Length",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rapidApiKey = Deno.env.get("RAPIDAPI_KEY");
    if (!rapidApiKey) {
      return new Response("RAPIDAPI_KEY not configured", {
        status: 500,
        headers: corsHeaders,
      });
    }

    const url = new URL(req.url);
    const filename = url.searchParams.get("filename");

    if (!filename) {
      return new Response("Missing filename parameter", {
        status: 400,
        headers: corsHeaders,
      });
    }

    // Sanitize filename to prevent path traversal
    const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, "");
    if (!sanitized || sanitized !== filename) {
      return new Response("Invalid filename", {
        status: 400,
        headers: corsHeaders,
      });
    }

    const videoUrl = `https://musclewiki-api.p.rapidapi.com/stream/videos/branded/${sanitized}`;

    // Forward Range header for seeking support
    const headers: Record<string, string> = {
      "X-RapidAPI-Key": rapidApiKey,
      "X-RapidAPI-Host": "musclewiki-api.p.rapidapi.com",
    };

    const rangeHeader = req.headers.get("Range");
    if (rangeHeader) {
      headers["Range"] = rangeHeader;
    }

    const response = await fetch(videoUrl, { headers });

    if (!response.ok && response.status !== 206) {
      const text = await response.text();
      return new Response(`Video fetch failed: ${response.status}`, {
        status: response.status,
        headers: corsHeaders,
      });
    }

    // Build response headers
    const responseHeaders: Record<string, string> = {
      ...corsHeaders,
      "Content-Type": "video/mp4",
      "Cache-Control": "public, max-age=86400",
      "Accept-Ranges": "bytes",
    };

    // Forward relevant headers from upstream
    const contentLength = response.headers.get("Content-Length");
    if (contentLength) responseHeaders["Content-Length"] = contentLength;

    const contentRange = response.headers.get("Content-Range");
    if (contentRange) responseHeaders["Content-Range"] = contentRange;

    return new Response(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error("Proxy error:", err);
    return new Response(String(err), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
