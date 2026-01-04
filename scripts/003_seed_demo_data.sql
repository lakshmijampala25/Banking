-- This script is for demo purposes only
-- It simulates loan approval algorithm and creates initial wallet for new users

-- Function to auto-create default wallet on profile creation
create or replace function public.handle_new_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.wallets (user_id, balance, currency, status)
  values (new.id, 0.00, 'USD', 'active')
  on conflict (user_id, currency) do nothing;
  
  return new;
end;
$$;

drop trigger if exists on_profile_created on public.profiles;
create trigger on_profile_created
  after insert on public.profiles
  for each row
  execute function public.handle_new_profile();
