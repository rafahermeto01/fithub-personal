import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Copy, Trophy, Users, Flame, Heart, MessageSquare, Send, Image, Clock } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}min`;
  return `${m}min`;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `${days}d`;
}

const medalColors = ["text-yellow-400", "text-gray-400", "text-amber-600"];

export default function ChallengeDetail({ challengeId }: { challengeId: string }) {
  const { session } = useAuth();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();
  const [activeView, setActiveView] = useState<"ranking" | "feed">("ranking");
  const [postTitle, setPostTitle] = useState("");
  const [postImage, setPostImage] = useState<File | null>(null);
  const [posting, setPosting] = useState(false);
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  // Challenge info
  const { data: challenge } = useQuery({
    queryKey: ["challenge", challengeId],
    queryFn: async () => {
      const { data, error } = await supabase.from("challenges").select("*").eq("id", challengeId).single();
      if (error) throw error;
      return data;
    },
  });

  // Members with profiles for leaderboard
  const { data: members = [] } = useQuery({
    queryKey: ["challenge-members", challengeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("challenge_members")
        .select("*, profiles:user_id(full_name, avatar_url)")
        .eq("challenge_id", challengeId)
        .order("points", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Posts
  const { data: posts = [] } = useQuery({
    queryKey: ["challenge-posts", challengeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("challenge_posts")
        .select("*, profiles:user_id(full_name, avatar_url), post_likes(count), post_comments(count)")
        .eq("challenge_id", challengeId)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
  });

  // My likes
  const { data: myLikes = [] } = useQuery({
    queryKey: ["my-likes", challengeId, userId],
    queryFn: async () => {
      if (!userId) return [];
      const postIds = posts.map((p: any) => p.id);
      if (postIds.length === 0) return [];
      const { data, error } = await supabase
        .from("post_likes")
        .select("post_id")
        .eq("user_id", userId)
        .in("post_id", postIds);
      if (error) throw error;
      return (data || []).map((l: any) => l.post_id);
    },
    enabled: posts.length > 0,
  });

  // Like/unlike
  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      const isLiked = myLikes.includes(postId);
      if (isLiked) {
        await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId!);
      } else {
        await supabase.from("post_likes").insert({ post_id: postId, user_id: userId! });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["challenge-posts", challengeId] });
      queryClient.invalidateQueries({ queryKey: ["my-likes", challengeId] });
    },
  });

  // Comments for expanded post
  const { data: comments = [] } = useQuery({
    queryKey: ["post-comments", expandedComments],
    queryFn: async () => {
      if (!expandedComments) return [];
      const { data, error } = await supabase
        .from("post_comments")
        .select("*, profiles:user_id(full_name)")
        .eq("post_id", expandedComments)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: !!expandedComments,
  });

  const commentMutation = useMutation({
    mutationFn: async () => {
      if (!commentText.trim() || !expandedComments) return;
      const { error } = await supabase.from("post_comments").insert({
        post_id: expandedComments,
        user_id: userId!,
        content: commentText.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["post-comments", expandedComments] });
      queryClient.invalidateQueries({ queryKey: ["challenge-posts", challengeId] });
    },
  });

  // Create post
  const handlePost = async () => {
    if (!postTitle.trim()) {
      toast.error("Adicione um título.");
      return;
    }
    setPosting(true);
    try {
      let imageUrl: string | null = null;
      if (postImage && userId) {
        const ext = postImage.name.split(".").pop();
        const path = `${userId}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("challenge-photos").upload(path, postImage);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("challenge-photos").getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from("challenge_posts").insert({
        challenge_id: challengeId,
        user_id: userId!,
        title: postTitle.trim(),
        image_url: imageUrl,
      });
      if (error) throw error;

      // Award +1 point for manual post (GymRats rule)
      try {
        const { data: membership } = await supabase
          .from("challenge_members")
          .select("id, points")
          .eq("challenge_id", challengeId)
          .eq("user_id", userId!)
          .single();
        if (membership) {
          await supabase
            .from("challenge_members")
            .update({ points: (membership.points || 0) + 1 })
            .eq("id", membership.id);
        }
      } catch {}

      setPostTitle("");
      setPostImage(null);
      queryClient.invalidateQueries({ queryKey: ["challenge-posts", challengeId] });
      queryClient.invalidateQueries({ queryKey: ["challenge-members", challengeId] });
      toast.success("Post publicado!");
    } catch {
      toast.error("Erro ao publicar.");
    } finally {
      setPosting(false);
    }
  };

  const copyCode = () => {
    if (challenge?.invite_code) {
      navigator.clipboard.writeText(challenge.invite_code);
      toast.success("Código copiado!");
    }
  };

  return (
    <div className="space-y-4">
      {/* Challenge Header */}
      {challenge && (
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start justify-between mb-2">
            <h2 className="text-lg font-display font-bold text-foreground">{challenge.name}</h2>
            <button onClick={copyCode} className="flex items-center gap-1.5 px-2.5 py-1 bg-secondary rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
              <Copy className="w-3 h-3" />
              {challenge.invite_code}
            </button>
          </div>
          {challenge.description && <p className="text-sm text-muted-foreground mb-2">{challenge.description}</p>}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{members.length} participantes</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />até {new Date(challenge.end_date).toLocaleDateString("pt-BR")}</span>
          </div>
        </div>
      )}

      {/* View Toggle */}
      <div className="flex gap-1 p-1 bg-card border border-border rounded-xl">
        <button onClick={() => setActiveView("ranking")} className={cn("flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-all",
          activeView === "ranking" ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground")}>
          <Trophy className="w-3.5 h-3.5" /> Ranking
        </button>
        <button onClick={() => setActiveView("feed")} className={cn("flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-all",
          activeView === "feed" ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground")}>
          <Flame className="w-3.5 h-3.5" /> Feed
        </button>
      </div>

      {/* Ranking */}
      {activeView === "ranking" && (
        <div className="bg-card border border-border rounded-xl p-4">
          {/* Top 3 Podium */}
          {members.length >= 1 && (
            <div className="flex items-end justify-center gap-3 mb-6 pt-4">
              {[1, 0, 2].map((idx) => {
                const member = members[idx];
                if (!member) return <div key={idx} className="w-20" />;
                const profile = member.profiles as any;
                const isFirst = idx === 0;
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={cn("flex flex-col items-center", isFirst ? "order-1" : idx === 1 ? "order-0" : "order-2")}
                  >
                    <Trophy className={cn("w-5 h-5 mb-1", medalColors[idx] || "text-muted")} />
                    <div className={cn("rounded-full bg-secondary flex items-center justify-center overflow-hidden mb-1",
                      isFirst ? "w-14 h-14 ring-2 ring-primary" : "w-10 h-10")}>
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-muted-foreground">{(profile?.full_name || "?")[0]}</span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-foreground text-center truncate max-w-[80px]">{profile?.full_name || "Anônimo"}</p>
                    <p className="text-[10px] font-bold text-primary tabular-nums">{Number(member.points).toFixed(0)} pts</p>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Full ranking list */}
          <div className="space-y-1">
            {members.map((m: any, i: number) => {
              const profile = m.profiles as any;
              return (
                <div key={m.id} className={cn("flex items-center gap-3 px-3 py-2 rounded-lg",
                  m.user_id === userId ? "bg-primary/10" : i < 3 ? "bg-secondary/50" : "")}>
                  <span className="text-xs font-bold text-muted-foreground w-5 tabular-nums">{i + 1}</span>
                  <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-bold text-muted-foreground">{(profile?.full_name || "?")[0]}</span>
                    )}
                  </div>
                  <span className="flex-1 text-sm text-foreground truncate">{profile?.full_name || "Anônimo"}</span>
                  <span className="text-xs font-bold text-primary tabular-nums">{Number(m.points).toFixed(0)}</span>
                </div>
              );
            })}
          </div>

          {members.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Nenhum participante ainda.</p>}
        </div>
      )}

      {/* Feed */}
      {activeView === "feed" && (
        <div className="space-y-3">
          {/* New Post */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-2">
            <input
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="O que você treinou hoje?"
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                <Image className="w-3.5 h-3.5" />
                {postImage ? postImage.name : "Foto"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setPostImage(e.target.files?.[0] || null)} />
              </label>
              <button onClick={handlePost} disabled={posting} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                <Send className="w-3 h-3" />
                {posting ? "Enviando..." : "Publicar"}
              </button>
            </div>
          </div>

          {/* Posts */}
          {posts.map((post: any) => {
            const profile = post.profiles as any;
            const isLiked = myLikes.includes(post.id);
            const likeCount = post.post_likes?.[0]?.count || 0;
            const commentCount = post.post_comments?.[0]?.count || 0;
            const showComments = expandedComments === post.id;

            return (
              <div key={post.id} className="bg-card border border-border rounded-xl overflow-hidden">
                {/* Post Header */}
                <div className="flex items-center gap-2 p-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-bold text-muted-foreground">{(profile?.full_name || "?")[0]}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{profile?.full_name || "Anônimo"}</p>
                    <p className="text-[10px] text-muted-foreground">{timeAgo(post.created_at)}</p>
                  </div>
                </div>

                {/* Image */}
                {post.image_url && (
                  <img src={post.image_url} alt="" className="w-full max-h-64 object-cover" />
                )}

                {/* Content */}
                <div className="p-3">
                  <p className="text-sm text-foreground">{post.title}</p>
                  {post.workout_duration_seconds && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDuration(post.workout_duration_seconds)}
                      {post.workout_type && ` · ${post.workout_type}`}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4 px-3 pb-3">
                  <button onClick={() => likeMutation.mutate(post.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Heart className={cn("w-4 h-4", isLiked && "text-destructive fill-destructive")} />
                    {likeCount > 0 && <span className="tabular-nums">{likeCount}</span>}
                  </button>
                  <button onClick={() => setExpandedComments(showComments ? null : post.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    {commentCount > 0 && <span className="tabular-nums">{commentCount}</span>}
                  </button>
                </div>

                {/* Comments */}
                {showComments && (
                  <div className="border-t border-border px-3 py-2 space-y-2">
                    {comments.map((c: any) => (
                      <div key={c.id} className="flex gap-2">
                        <span className="text-xs font-medium text-foreground flex-shrink-0">{(c.profiles as any)?.full_name || "Anônimo"}</span>
                        <span className="text-xs text-muted-foreground">{c.content}</span>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-1">
                      <input
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Comentar..."
                        className="flex-1 bg-secondary border border-border rounded-lg px-2 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        onKeyDown={(e) => e.key === "Enter" && commentMutation.mutate()}
                      />
                      <button onClick={() => commentMutation.mutate()} className="px-2 py-1 bg-primary text-primary-foreground rounded-lg text-xs">
                        <Send className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {posts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <Flame className="w-6 h-6 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Nenhum post ainda. Seja o primeiro!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
