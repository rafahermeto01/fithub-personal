-- Migration for Admin functionality: add 'blocked' column and admin roles

-- Add blocked column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'profiles'
        AND column_name = 'blocked'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN blocked BOOLEAN DEFAULT false NOT NULL;
    END IF;
END $$;

-- Update role check constraint to allow 'admin'
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('trainer', 'student', 'admin'));

-- Admin Select Policy for all public tables
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE format('
            DROP POLICY IF EXISTS "Admin can view %I" ON public.%I;
            CREATE POLICY "Admin can view %I"
            ON public.%I FOR SELECT
            USING (
                EXISTS (
                    SELECT 1 FROM public.profiles
                    WHERE id = auth.uid() AND role = ''admin''
                )
            );
        ', r.tablename, r.tablename, r.tablename, r.tablename);
    END LOOP;
END
$$;

-- Admin Update Policy for Profiles
DROP POLICY IF EXISTS "Admin can update profiles" ON public.profiles;
CREATE POLICY "Admin can update profiles"
ON public.profiles FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.profiles admin_profile
        WHERE admin_profile.id = auth.uid() AND admin_profile.role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles admin_profile
        WHERE admin_profile.id = auth.uid() AND admin_profile.role = 'admin'
    )
);

-- Function to get all users including emails (for Admin Panel)
CREATE OR REPLACE FUNCTION public.admin_get_users()
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  role TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE,
  blocked BOOLEAN,
  email TEXT,
  trainer_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT 
    p.id, p.full_name, p.role, p.created_at, p.updated_at, p.blocked, au.email::TEXT, p.trainer_id
  FROM public.profiles p
  LEFT JOIN auth.users au ON p.id = au.id;
END;
$$;
