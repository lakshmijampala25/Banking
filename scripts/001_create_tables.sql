-- Create profiles table for user information
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create wallets table for digital wallet management
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  balance decimal(15, 2) default 0.00 check (balance >= 0),
  currency text default 'USD',
  status text default 'active' check (status in ('active', 'frozen', 'closed')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(user_id, currency)
);

-- Create transactions table for payment processing
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('deposit', 'withdrawal', 'transfer_in', 'transfer_out', 'loan_disbursement', 'loan_repayment')),
  amount decimal(15, 2) not null check (amount > 0),
  recipient_wallet_id uuid references public.wallets(id),
  description text,
  status text default 'completed' check (status in ('pending', 'completed', 'failed', 'reversed')),
  created_at timestamp with time zone default now()
);

-- Create loans table for loan approval system
create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount decimal(15, 2) not null check (amount > 0),
  interest_rate decimal(5, 2) not null check (interest_rate >= 0),
  term_months integer not null check (term_months > 0),
  monthly_payment decimal(15, 2) not null,
  total_payable decimal(15, 2) not null,
  amount_paid decimal(15, 2) default 0.00,
  purpose text not null,
  employment_status text not null,
  annual_income decimal(15, 2) not null,
  credit_score integer check (credit_score between 300 and 850),
  status text default 'pending' check (status in ('pending', 'approved', 'rejected', 'disbursed', 'active', 'completed', 'defaulted')),
  application_date timestamp with time zone default now(),
  reviewed_date timestamp with time zone,
  disbursement_date timestamp with time zone,
  rejection_reason text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create indexes for performance
create index if not exists idx_wallets_user_id on public.wallets(user_id);
create index if not exists idx_transactions_wallet_id on public.transactions(wallet_id);
create index if not exists idx_transactions_user_id on public.transactions(user_id);
create index if not exists idx_loans_user_id on public.loans(user_id);
create index if not exists idx_loans_status on public.loans(status);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.transactions enable row level security;
alter table public.loans enable row level security;

-- Profiles policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Wallets policies
create policy "Users can view their own wallets"
  on public.wallets for select
  using (auth.uid() = user_id);

create policy "Users can insert their own wallets"
  on public.wallets for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own wallets"
  on public.wallets for update
  using (auth.uid() = user_id);

-- Transactions policies
create policy "Users can view their own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

-- Loans policies
create policy "Users can view their own loans"
  on public.loans for select
  using (auth.uid() = user_id);

create policy "Users can insert their own loans"
  on public.loans for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own loans"
  on public.loans for update
  using (auth.uid() = user_id);
