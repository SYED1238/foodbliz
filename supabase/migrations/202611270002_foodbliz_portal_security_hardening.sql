-- Move helper functions to private schema, optimize auth.uid() initplans, and index remaining foreign keys.
CREATE SCHEMA IF NOT EXISTS private;

CREATE OR REPLACE FUNCTION private.try_parse_uuid(input text)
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

CREATE OR REPLACE FUNCTION private.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = (select auth.uid())
      AND p.role = 'super_admin'
      AND p.is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION private.is_active_restaurant_member(target_restaurant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT CASE
    WHEN target_restaurant_id IS NULL OR (select auth.uid()) IS NULL THEN false
    ELSE EXISTS (
      SELECT 1
      FROM public.restaurant_members m
      JOIN public.restaurants r ON r.id = m.restaurant_id
      JOIN public.profiles p ON p.id = (select auth.uid())
      WHERE m.restaurant_id = target_restaurant_id
        AND m.user_id = (select auth.uid())
        AND m.is_active = true
        AND r.status = 'active'
        AND p.is_active = true
    )
  END;
$$;

GRANT USAGE ON SCHEMA private TO authenticated, service_role;
REVOKE ALL ON FUNCTION private.try_parse_uuid(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.try_parse_uuid(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION private.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_super_admin() TO authenticated, service_role;
REVOKE ALL ON FUNCTION private.is_active_restaurant_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_active_restaurant_member(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.protect_profile_privilege_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, auth
AS $$
BEGIN
  NEW.email = lower(trim(NEW.email));
  IF current_setting('role', true) IN ('authenticated', 'anon') AND NOT private.is_super_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role OR NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      RAISE EXCEPTION 'Unauthorized modification of role or account status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_privilege_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_auth_user_sync() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_member_user_id() FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS profiles_select_policy ON public.profiles;
CREATE POLICY profiles_select_policy ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (select auth.uid()) OR private.is_super_admin());

DROP POLICY IF EXISTS profiles_update_policy ON public.profiles;
CREATE POLICY profiles_update_policy ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (select auth.uid()) OR private.is_super_admin())
  WITH CHECK (id = (select auth.uid()) OR private.is_super_admin());

DROP POLICY IF EXISTS restaurants_select_policy ON public.restaurants;
CREATE POLICY restaurants_select_policy ON public.restaurants
  FOR SELECT TO authenticated
  USING (private.is_super_admin() OR private.is_active_restaurant_member(id));

DROP POLICY IF EXISTS restaurants_insert_policy ON public.restaurants;
CREATE POLICY restaurants_insert_policy ON public.restaurants
  FOR INSERT TO authenticated
  WITH CHECK (private.is_super_admin());

DROP POLICY IF EXISTS restaurants_update_policy ON public.restaurants;
CREATE POLICY restaurants_update_policy ON public.restaurants
  FOR UPDATE TO authenticated
  USING (private.is_super_admin())
  WITH CHECK (private.is_super_admin());

DROP POLICY IF EXISTS restaurants_delete_policy ON public.restaurants;
CREATE POLICY restaurants_delete_policy ON public.restaurants
  FOR DELETE TO authenticated
  USING (private.is_super_admin());

DROP POLICY IF EXISTS restaurant_members_select_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_select_policy ON public.restaurant_members
  FOR SELECT TO authenticated
  USING (
    private.is_super_admin()
    OR (user_id = (select auth.uid()) AND is_active = true)
  );

DROP POLICY IF EXISTS restaurant_members_insert_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_insert_policy ON public.restaurant_members
  FOR INSERT TO authenticated
  WITH CHECK (private.is_super_admin());

DROP POLICY IF EXISTS restaurant_members_update_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_update_policy ON public.restaurant_members
  FOR UPDATE TO authenticated
  USING (private.is_super_admin())
  WITH CHECK (private.is_super_admin());

DROP POLICY IF EXISTS restaurant_members_delete_policy ON public.restaurant_members;
CREATE POLICY restaurant_members_delete_policy ON public.restaurant_members
  FOR DELETE TO authenticated
  USING (private.is_super_admin());

DROP POLICY IF EXISTS restaurant_assets_select_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_select_policy ON public.restaurant_assets
  FOR SELECT TO authenticated
  USING (private.is_super_admin() OR private.is_active_restaurant_member(restaurant_id));

DROP POLICY IF EXISTS restaurant_assets_insert_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_insert_policy ON public.restaurant_assets
  FOR INSERT TO authenticated
  WITH CHECK (private.is_super_admin());

DROP POLICY IF EXISTS restaurant_assets_update_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_update_policy ON public.restaurant_assets
  FOR UPDATE TO authenticated
  USING (private.is_super_admin())
  WITH CHECK (private.is_super_admin());

DROP POLICY IF EXISTS restaurant_assets_delete_policy ON public.restaurant_assets;
CREATE POLICY restaurant_assets_delete_policy ON public.restaurant_assets
  FOR DELETE TO authenticated
  USING (private.is_super_admin());

DROP POLICY IF EXISTS storage_assets_admin_all ON storage.objects;
CREATE POLICY storage_assets_admin_all ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'restaurant-assets' AND private.is_super_admin())
  WITH CHECK (bucket_id = 'restaurant-assets' AND private.is_super_admin());

DROP POLICY IF EXISTS storage_assets_client_select ON storage.objects;
CREATE POLICY storage_assets_client_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'restaurant-assets'
    AND private.is_active_restaurant_member(private.try_parse_uuid((storage.foldername(name))[1]))
  );

DROP FUNCTION IF EXISTS public.is_super_admin();
DROP FUNCTION IF EXISTS public.is_active_restaurant_member(uuid);
DROP FUNCTION IF EXISTS public.try_parse_uuid(text);

CREATE INDEX IF NOT EXISTS idx_restaurants_created_by ON public.restaurants (created_by);
CREATE INDEX IF NOT EXISTS idx_restaurant_assets_uploaded_by ON public.restaurant_assets (uploaded_by);
