const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const getVideoFilename = (dbValue: string | null): string | null => {
  if (!dbValue) return null;

  if (dbValue.includes('/branded/')) {
    return dbValue.split('/branded/')[1];
  }

  return dbValue;
};

/**
 * Given a video URL stored in the database, returns the appropriate src for a <video> or <iframe> element.
 * IMPORTANT: Video filenames are case-sensitive and must be preserved exactly as stored.
 */
export function getVideoSrc(url: string | null | undefined): {
  type: "mp4" | "youtube" | null;
  src: string | null;
} {
  if (!url) return { type: null, src: null };

  const ytEmbed = getYouTubeEmbedUrl(url);
  if (ytEmbed) return { type: "youtube", src: ytEmbed };

  const filename = getVideoFilename(url);

  if (filename && (url.includes('/branded/') || !url.startsWith('http'))) {
    return {
      type: "mp4",
      src: `${SUPABASE_URL}/functions/v1/proxy-exercise-video?filename=${filename}`,
    };
  }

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
