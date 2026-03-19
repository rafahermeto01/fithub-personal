const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

/**
 * Extracts just the filename from a MuscleWiki URL or returns the value as-is if it's already a filename.
 */
function extractMuscleWikiFilename(url: string): string | null {
  if (url.includes("/branded/")) {
    return url.split("/branded/").pop() || null;
  }
  // Already a bare filename like "male-barbell-bench-press-front.mp4"
  if (url.endsWith(".mp4") && !url.startsWith("http")) {
    return url;
  }
  return null;
}

/**
 * Given a video URL (MuscleWiki full URL, bare filename, or YouTube), returns the appropriate
 * src for a <video> or <iframe> element.
 * 
 * IMPORTANT: This function reads video URLs directly from the database fields
 * (video_front_male, video_side_male, etc.) — it NEVER generates filenames programmatically.
 */
export function getVideoSrc(url: string | null | undefined): {
  type: "mp4" | "youtube" | null;
  src: string | null;
} {
  if (!url) return { type: null, src: null };

  // YouTube
  const ytEmbed = getYouTubeEmbedUrl(url);
  if (ytEmbed) return { type: "youtube", src: ytEmbed };

  // MuscleWiki URL or bare .mp4 filename → route through proxy
  const muscleWikiFilename = extractMuscleWikiFilename(url);
  if (muscleWikiFilename) {
    return {
      type: "mp4",
      src: `${SUPABASE_URL}/functions/v1/proxy-exercise-video?filename=${encodeURIComponent(muscleWikiFilename)}`,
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
