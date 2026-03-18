
-- Add equipment and thumbnail_url columns to exercise_library
ALTER TABLE public.exercise_library ADD COLUMN IF NOT EXISTS equipment text;
ALTER TABLE public.exercise_library ADD COLUMN IF NOT EXISTS thumbnail_url text;

-- Create custom_exercises table for trainer-specific exercises
CREATE TABLE IF NOT EXISTS public.custom_exercises (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trainer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  muscle_group text NOT NULL,
  equipment text,
  video_url text,
  thumbnail_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- RLS for custom_exercises
ALTER TABLE public.custom_exercises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Trainers manage own custom exercises"
  ON public.custom_exercises FOR ALL
  TO authenticated
  USING (auth.uid() = trainer_id)
  WITH CHECK (auth.uid() = trainer_id);

CREATE POLICY "Trainers can view own custom exercises"
  ON public.custom_exercises FOR SELECT
  TO authenticated
  USING (auth.uid() = trainer_id);

-- Trigger for updated_at
CREATE TRIGGER update_custom_exercises_updated_at
  BEFORE UPDATE ON public.custom_exercises
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
