
-- 0002: Supabase adds public.rls_auto_enable() (event-trigger helper for "Enable RLS on new tables").
-- It must not be callable through the API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
