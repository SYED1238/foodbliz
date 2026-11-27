-- FoodBliz Phase 1: Restaurant Client Asset Management Portal Schema, RLS & Private Storage

-- 1. Timestamp helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  role text NOT NULL DEFAULT 'client' CHECK (role IN ('super_admin', 'client')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_email_normalized CHECK (email = lower(trim(email)))
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (email);
CREATE INDEX IF NOT EXISTS idx_profiles_role_active ON public.profiles (role, is_active);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Restaurants table
CREATE TABLE IF NOT EXISTS public.restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_code text NOT NULL UNIQUE,
  name text NOT NULL,
  owner_name text NOT NULL,
  contact_number text,
  location text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT restaurants_code_nonempty CHECK (length(trim(restaurant_code)) >= 2),
  CONSTRAINT restaurants_name_nonempty CHECK (length(trim(name)) >= 2)
);

CREATE INDEX IF NOT EXISTS idx_restaurants_status ON public.restaurants (status);
CREATE INDEX IF NOT EXISTS idx_restaurants_created_at ON public.restaurants (created_at DESC);

DROP TRIGGER IF EXISTS trg_restaurants_updated_at ON public.restaurants;
CREATE TRIGGER trg_restaurants_updated_at
  BEFORE UPDATE ON public.restaurants
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Restaurant members (multiple authorized Google emails per restaurant)
CREATE TABLE IF NOT EXISTS public.restaurant_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  authorized_email text NOT NULL,
  member_name text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT restaurant_members_email_normalized CHECK (authorized_email = lower(trim(authorized_email))),
  CONSTRAINT restaurant_members_unique_email_per_restaurant UNIQUE (restaurant_id, authorized_email)
);

CREATE INDEX IF NOT EXISTS idx_restaurant_members_restaurant_id ON public.restaurant_members (restaurant_id);
CREATE INDEX IF NOT EXISTS idx_restaurant_members_user_id ON public.restaurant_members (user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_restaurant_members_email ON public.restaurant_members (authorized_email, is_active);

DROP TRIGGER IF EXISTS trg_restaurant_members_updated_at ON public.restaurant_members;
CREATE TRIGGER trg_restaurant_members_updated_at
  BEFORE UPDATE ON public.restaurant_members
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 5. Restaurant assets
CREATE TABLE IF NOT EXISTS public.restaurant_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('website_dashboard', 'mobile_apps', 'brand_assets', 'qr_codes', 'documents')),
  asset_subtype text,
  description text,
  source_type text NOT NULL CHECK (source_type IN ('storage_file', 'external_url')),
  external_url text,
  storage_bucket text,
  storage_path text UNIQUE,
  file_name text,
  mime_type text,
  file_size_bytes bigint,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT restaurant_assets_name_nonempty CHECK (length(trim(name)) >= 1),
  CONSTRAINT restaurant_assets_source_consistency CHECK (
    (source_type = 'external_url' AND external_url IS NOT NULL AND external_url ~* '^https?://' AND storage_path IS NULL AND storage_bucket IS NULL)
    OR
    (source_type = 'storage_file' AND storage_bucket = 'restaurant-assets' AND storage_path IS NOT NULL AND storage_path LIKE (restaurant_id::text || '/%') AND external_url IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_restaurant_assets_restaurant_id ON public.restaurant_assets (restaurant_id, category, created_at DESC);

DROP TRIGGER IF EXISTS trg_restaurant_assets_updated_at ON public.restaurant_assets;
CREATE TRIGGER trg_restaurant_assets_updated_at
  BEFORE UPDATE ON public.restaurant_assets
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Safe UUID parser for storage path folder enforcement
CREATE OR REPLACE FUNCTION public.try_parse_uuid(input text)
RETURNS uuid
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
BEGIN
  RETURN input::uuid;
EXCEPTION WHEN invalid_text_representation THEN
  RETURN NULL;
END;
$$;

-- 7. Security helper functions (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'super_admin'
      AND p.is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_restaurant_member(target_restaurant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT CASE
    WHEN target_restaurant_id IS NULL OR auth.uid() IS NULL THEN false
    ELSE EXISTS (
      SELECT 1
      FROM public.restaurant_members m
      JOIN public.restaurants r ON r.id = m.restaurant_id
      JOIN public.profiles p ON p.id = auth.uid()
      WHERE m.restaurant_id = target_restaurant_id
        AND m.user_id = auth.uid()
        AND m.is_active = true
        AND r.status = 'active'
        AND p.is_active = true
    )
  END;
$$;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.is_active_restaurant_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_restaurant_member(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.try_parse_uuid(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.try_parse_uuid(text) TO authenticated, service_role;

-- 8. Prevent clients from escalating their own role or active flag
CREATE OR REPLACE FUNCTION public.protect_profile_privilege_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  NEW.email = lower(trim(NEW.email));
  IF current_setting('role', true) IN ('authenticated', 'anon') AND NOT public.is_super_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role OR NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      RAISE EXCEPTION 'Unauthorized modification of role or account status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_privilege_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_privilege_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privilege_columns();

-- 9. Auto-sync profiles and link pre-authorized restaurant_members on auth.users events
CREATE OR REPLACE FUNCTION public.handle_auth_user_sync()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  normalized_email text;
BEGIN
  IF NEW.email IS NULL THEN
    RETURN NEW;
  END IF;

  normalized_email := lower(trim(NEW.email));

  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    normalized_email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
    updated_at = now();

  IF NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.restaurant_members
    SET user_id = NEW.id, updated_at = now()
    WHERE authorized_email = normalized_email
      AND (user_id IS NULL OR user_id IS DISTINCT FROM NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_synced ON auth.users;
CREATE TRIGGER on_auth_user_synced
  AFTER INSERT OR UPDATE OF email, email_confirmed_at, raw_user_meta_data ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_auth_user_sync();

-- 10. Auto-normalize & auto-link restaurant_members on insert/update
CREATE OR REPLACE FUNCTION public.sync_member_user_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  matched_user_id uuid;
BEGIN
  NEW.authorized_email := lower(trim(NEW.authorized_email));

  SELECT u.id INTO matched_user_id
  FROM auth.users u
  WHERE lower(trim(u.email)) = NEW.authorized_email
    AND u.email_confirmed_at IS NOT NULL
  ORDER BY u.created_at ASC
  LIMIT 1;

  NEW.user_id := matched_user_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_member_user_id ON public.restaurant_members;
CREATE TRIGGER trg_sync_member_user_id
  BEFORE INSERT OR UPDATE OF authorized_email ON public.restaurant_members
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_member_user_id();

-- 11. Strict Row-Level Security Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_assets ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
DROP POLICY IF EXISTS profiles_select_policy ON public.profiles;
CREATE POLICY profiles_select_policy ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS profiles_update_policy ON public.profiles;
CREATE POLICY profiles_update_policy ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_super_admin())
  WITH CHECK (id = auth.uid() OR public.is_super_admin());

-- Restaurants RLS
DROP POLICY IF EXISTS restaurants_select_policy ON public.restaurants;
CREATE POLICY restaurants_select_policy ON public.restaurants
  FOR SELECT TO authenticated
  USING (public.is_super_admin() OR public.is_active_restaurant_member(id));

DROP POLICY IF EXISTS restaurants_insert_policy ON public.restaurants;
CREATE POLICY restaurants_insert_policy ON public.restaurants
  FOR INSERT TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS restaurants_update_policy ON public.restaurants;
CREATE POLICY restaurants_update_policy ON public.restaurants
  FOR UPDATE TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS restaurants_delete_policy ON public.restaurants;
CREATE POLICY restaurants_delete_policy ON public.restaurants
  FOR DELETE TO authenticated
  USING (public.is_super_admin());

-- Restaurant Members RLS
DROP POLICY IF EXISTS restaurant_members_select_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_select_policy ON public.restaurant_members
  FOR SELECT TO authenticated
  USING (
    public.is_super_admin()
    OR (user_id = auth.uid() AND is_active = true)
  );

DROP POLICY IF EXISTS restaurant_members_insert_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_insert_policy ON public.restaurant_members
  FOR INSERT TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS restaurant_members_update_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_update_policy ON public.restaurant_members
  FOR UPDATE TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS restaurant_members_delete_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_delete_policy ON public.restaurant_members
  FOR DELETE TO authenticated
  USING (public.is_super_admin());

-- Restaurant Assets RLS (strictly read-only for active authorized members)
DROP POLICY IF EXISTS restaurant_assets_select_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_select_policy ON public.restaurant_assets
  FOR SELECT TO authenticated
  USING (public.is_super_admin() OR public.is_active_restaurant_member(restaurant_id));

DROP POLICY IF EXISTS restaurant_assets_insert_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_insert_policy ON public.restaurant_assets
  FOR INSERT TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS restaurant_assets_update_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_update_policy ON public.restaurant_assets
  FOR UPDATE TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS restaurant_assets_delete_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_delete_policy ON public.restaurant_assets
  FOR DELETE TO authenticated
  USING (public.is_super_admin());

-- 12. Private Storage Bucket & Strict Object Policies
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('restaurant-assets', 'restaurant-assets', false, 104857600)
ON CONFLICT (id) DO UPDATE
SET public = false, file_size_limit = 104857600;

DROP POLICY IF EXISTS storage_assets_admin_all ON storage.objects;
CREATE POLICY storage_assets_admin_all ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'restaurant-assets' AND public.is_super_admin())
  WITH CHECK (bucket_id = 'restaurant-assets' AND public.is_super_admin());

DROP POLICY IF EXISTS storage_assets_client_select ON storage.objects;
CREATE POLICY storage_assets_client_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'restaurant-assets'
    AND public.is_active_restaurant_member(public.try_parse_uuid((storage.foldername(name))[1]))
  );
