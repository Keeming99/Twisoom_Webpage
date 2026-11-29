-- Run AFTER you created the owner's user in Supabase: Authentication -> Users -> Add user.
-- Replace the email below with the owner's login email, then run it in the SQL Editor.
insert into public.admin_users (user_id)
select id from auth.users where email = 'owner@example.com'
on conflict do nothing;

-- Check it worked (should return 1 row):
-- select * from public.admin_users;
