
-- Exercise library table
CREATE TABLE public.exercise_library (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  muscle_group text NOT NULL,
  video_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.exercise_library ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can read
CREATE POLICY "Anyone authenticated can view exercise library"
ON public.exercise_library FOR SELECT TO authenticated
USING (true);

-- Only super admin can manage (we'll check email in app code, but use a function for RLS)
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE id = auth.uid() AND email = 'adm.movefit@gmail.com'
  )
$$;

CREATE POLICY "Super admin can insert exercise library"
ON public.exercise_library FOR INSERT TO authenticated
WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admin can update exercise library"
ON public.exercise_library FOR UPDATE TO authenticated
USING (public.is_super_admin());

CREATE POLICY "Super admin can delete exercise library"
ON public.exercise_library FOR DELETE TO authenticated
USING (public.is_super_admin());

CREATE TRIGGER update_exercise_library_updated_at
BEFORE UPDATE ON public.exercise_library
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
