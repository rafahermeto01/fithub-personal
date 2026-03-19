const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const MUSCLEWIKI_BASE = "https://api.musclewiki.com/stream/videos/branded/";

/**
 * Given a video URL (MuscleWiki or YouTube), returns the appropriate
 * src for a <video> or <iframe> element.
 */
export function getVideoSrc(url: string | null | undefined): {
  type: "mp4" | "youtube" | null;
  src: string | null;
} {
  if (!url) return { type: null, src: null };

  // YouTube
  const ytEmbed = getYouTubeEmbedUrl(url);
  if (ytEmbed) return { type: "youtube", src: ytEmbed };

  // MuscleWiki direct URL → route through proxy
  if (url.includes("api.musclewiki.com/stream/videos/")) {
    const filename = url.split("/").pop();
    if (filename) {
      return {
        type: "mp4",
        src: `${SUPABASE_URL}/functions/v1/proxy-exercise-video?filename=${encodeURIComponent(filename)}`,
      };
    }
  }

  // Bare filename (e.g. "male-Barbell-barbell-curl-front.mp4") → route through proxy
  if (/^(male|female)-[\w-]+-\w+\.mp4$/.test(url)) {
    return {
      type: "mp4",
      src: `${SUPABASE_URL}/functions/v1/proxy-exercise-video?filename=${encodeURIComponent(url)}`,
    };
  }

  // Other direct video URL (custom uploaded, etc.)
  if (url.endsWith(".mp4") || url.endsWith(".webm") || url.endsWith(".mov")) {
    return { type: "mp4", src: url };
  }

  return { type: null, src: null };
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    let videoId = "";
    if (u.hostname.includes("youtube.com")) videoId = u.searchParams.get("v") || "";
    else if (u.hostname.includes("youtu.be")) videoId = u.pathname.slice(1);
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}
