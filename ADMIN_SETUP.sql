-- RODAR ESTE SQL NO SUPABASE SQL EDITOR

-- 1. Adicionar coluna blocked (se não existir)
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

-- 2. Atualizar o domínio do campo role para aceitar 'admin'
-- Primeiramente, removemos a restrição antiga caso exista
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
-- Adicionamos a nova regra que aceita admin, trainer e student
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('trainer', 'student', 'admin'));

-- 3. Injetar a role de admin no seu usuário principal
-- Substituímos rafahermeto@hotmail.com pelo seu e-mail caso seja outro
UPDATE public.profiles 
SET role = 'admin' 
WHERE id = (SELECT id FROM auth.users WHERE email = 'rafahermeto@hotmail.com' LIMIT 1);

-- 4. Criar as diretrizes de Segurança (RLS) para o Admin enxergar todas as tabelas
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

-- 5. Permitir que o Admin altere os perfis (bloquear/desbloquear)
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

-- 6. RPC Function para o Admin puxar todos usuários incluindo e-mails sigilosos do auth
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
