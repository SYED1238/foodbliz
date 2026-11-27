-- Explicit least-privilege table grants (anon blocked; authenticated governed by strict RLS; service_role full server access)
GRANT USAGE ON SCHEMA public TO authenticated, service_role;

REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.restaurants FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.restaurant_members FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.restaurant_assets FROM PUBLIC, anon;

GRANT ALL PRIVILEGES ON TABLE public.profiles TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.restaurants TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.restaurant_members TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.restaurant_assets TO service_role;

GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.restaurants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.restaurant_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.restaurant_assets TO authenticated;
