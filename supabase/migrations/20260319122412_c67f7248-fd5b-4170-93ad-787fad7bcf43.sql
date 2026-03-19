-- Drop existing exercise_library table (no foreign keys reference it)
DROP TABLE IF EXISTS public.exercise_library CASCADE;

-- Create new exercise_library table
CREATE TABLE public.exercise_library (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id integer UNIQUE,
  name text NOT NULL,
  name_pt text,
  category text,
  target_muscles text[],
  difficulty text,
  force_type text,
  instructions text[],
  video_front_male text,
  video_side_male text,
  video_front_female text,
  video_side_female text,
  custom_video_url text,
  is_custom boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.exercise_library ENABLE ROW LEVEL SECURITY;

-- SELECT: authenticated users can read global exercises OR their own custom ones
CREATE POLICY "Authenticated users can read exercises"
  ON public.exercise_library FOR SELECT TO authenticated
  USING (is_custom = false OR created_by = auth.uid());

-- INSERT: authenticated users can insert only custom exercises they own
CREATE POLICY "Users can insert custom exercises"
  ON public.exercise_library FOR INSERT TO authenticated
  WITH CHECK (is_custom = true AND created_by = auth.uid());

-- UPDATE: only creator can update their custom exercises
CREATE POLICY "Users can update own custom exercises"
  ON public.exercise_library FOR UPDATE TO authenticated
  USING (is_custom = true AND created_by = auth.uid());

-- DELETE: only creator can delete their custom exercises
CREATE POLICY "Users can delete own custom exercises"
  ON public.exercise_library FOR DELETE TO authenticated
  USING (is_custom = true AND created_by = auth.uid());

-- Super admin full access (for imports)
CREATE POLICY "Super admin full access"
  ON public.exercise_library FOR ALL TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- Indexes
CREATE INDEX idx_exercise_library_category ON public.exercise_library (category);
CREATE INDEX idx_exercise_library_target_muscles ON public.exercise_library USING GIN (target_muscles);
CREATE INDEX idx_exercise_library_difficulty ON public.exercise_library (difficulty);
CREATE INDEX idx_exercise_library_name ON public.exercise_library (name);
CREATE INDEX idx_exercise_library_created_by ON public.exercise_library (created_by);