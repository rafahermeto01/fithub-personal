
-- Challenges
CREATE TABLE public.challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date NOT NULL,
  scoring_type text NOT NULL DEFAULT 'workouts', -- workouts, minutes, calories, streak
  is_team_based boolean NOT NULL DEFAULT false,
  invite_code text NOT NULL DEFAULT upper(substr(md5(random()::text), 1, 6)),
  status text NOT NULL DEFAULT 'active', -- active, ended
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view challenges" ON public.challenges
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can create challenges" ON public.challenges
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their challenges" ON public.challenges
  FOR UPDATE TO authenticated USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their challenges" ON public.challenges
  FOR DELETE TO authenticated USING (auth.uid() = creator_id);

-- Challenge Members
CREATE TABLE public.challenge_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  team_name text,
  points numeric NOT NULL DEFAULT 0,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(challenge_id, user_id)
);

ALTER TABLE public.challenge_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view members" ON public.challenge_members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join challenges" ON public.challenge_members
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave challenges" ON public.challenge_members
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "System can update points" ON public.challenge_members
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Challenge Posts (feed)
CREATE TABLE public.challenge_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  image_url text,
  workout_duration_seconds integer,
  workout_type text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.challenge_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view posts" ON public.challenge_posts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create posts" ON public.challenge_posts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts" ON public.challenge_posts
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Post Likes
CREATE TABLE public.post_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.challenge_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(post_id, user_id)
);

ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view likes" ON public.post_likes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can like" ON public.post_likes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike" ON public.post_likes
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Post Comments
CREATE TABLE public.post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.challenge_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view comments" ON public.post_comments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create comments" ON public.post_comments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments" ON public.post_comments
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Clubs (permanent communities)
CREATE TABLE public.clubs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  invite_code text NOT NULL DEFAULT upper(substr(md5(random()::text), 1, 6)),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view clubs" ON public.clubs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create clubs" ON public.clubs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update clubs" ON public.clubs
  FOR UPDATE TO authenticated USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete clubs" ON public.clubs
  FOR DELETE TO authenticated USING (auth.uid() = creator_id);

-- Club Members
CREATE TABLE public.club_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id uuid NOT NULL REFERENCES public.clubs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  weekly_points numeric NOT NULL DEFAULT 0,
  monthly_points numeric NOT NULL DEFAULT 0,
  total_points numeric NOT NULL DEFAULT 0,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(club_id, user_id)
);

ALTER TABLE public.club_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view club members" ON public.club_members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join clubs" ON public.club_members
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave clubs" ON public.club_members
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can update own club points" ON public.club_members
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Storage bucket for challenge post images
INSERT INTO storage.buckets (id, name, public) VALUES ('challenge-photos', 'challenge-photos', true);

CREATE POLICY "Authenticated users can upload challenge photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'challenge-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view challenge photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'challenge-photos');

-- Triggers for updated_at
CREATE TRIGGER update_challenges_updated_at BEFORE UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_clubs_updated_at BEFORE UPDATE ON public.clubs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
