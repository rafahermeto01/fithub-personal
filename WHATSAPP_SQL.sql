ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp text DEFAULT null;

-- Permitir que o admin veja o whatsapp nos dados do admin_get_users
DROP FUNCTION IF EXISTS public.admin_get_users();
CREATE OR REPLACE FUNCTION public.admin_get_users()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin') THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT json_agg(row_to_json(t))
  INTO result
  FROM (
    SELECT 
      p.id,
      p.full_name,
      u.email,
      p.role,
      p.blocked,
      p.trainer_id,
      p.invite_code,
      p.avatar_url,
      p.whatsapp,
      p.created_at,
      p.updated_at,
      p.status,
      p.last_workout_at
    FROM public.profiles p
    LEFT JOIN auth.users u ON u.id = p.id
    ORDER BY p.created_at DESC
  ) t;

  RETURN COALESCE(result, '[]'::json);
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, whatsapp, invite_code, trainer_id, status)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    NEW.raw_user_meta_data->>'whatsapp',
    CASE WHEN COALESCE(NEW.raw_user_meta_data->>'role', 'student') = 'trainer' 
         THEN upper(substr(md5(random()::text), 1, 6))
         ELSE NEW.raw_user_meta_data->>'invite_code'
    END,
    CASE WHEN COALESCE(NEW.raw_user_meta_data->>'role', 'student') = 'student'
         THEN (SELECT id FROM public.profiles WHERE invite_code = NEW.raw_user_meta_data->>'invite_code' LIMIT 1)
         ELSE NULL
    END,
    'active'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
