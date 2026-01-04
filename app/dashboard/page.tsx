import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardOverview } from "@/components/dashboard-overview"
import { QuickActions } from "@/components/quick-actions"
import { RecentTransactions } from "@/components/recent-transactions"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect("/auth/login")
  }

  // Fetch user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Fetch user wallet
  const { data: wallet } = await supabase
    .from("wallets")
    .select("*")
    .eq("user_id", user.id)
    .eq("currency", "USD")
    .single()

  // Fetch recent transactions
  const { data: transactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Fetch active loans
  const { data: loans } = await supabase
    .from("loans")
    .select("*")
    .eq("user_id", user.id)
    .in("status", ["active", "disbursed"])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
              </svg>
            </div>
            <span className="text-lg font-semibold">FinBank</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="/dashboard" className="font-medium text-primary">
              Dashboard
            </a>
            <a href="/wallet" className="text-muted-foreground hover:text-foreground transition-colors">
              Wallet
            </a>
            <a href="/payments" className="text-muted-foreground hover:text-foreground transition-colors">
              Payments
            </a>
            <a href="/loans" className="text-muted-foreground hover:text-foreground transition-colors">
              Loans
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Welcome, {profile?.full_name}</span>
            <form action="/auth/logout" method="post">
              <button type="submit" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-slate-50">
        <div className="container py-8 space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">{"Welcome back! Here's your financial overview."}</p>
          </div>

          <DashboardOverview wallet={wallet} loans={loans || []} />

          <div className="grid gap-6 md:grid-cols-2">
            <QuickActions />
            <RecentTransactions transactions={transactions || []} />
          </div>
        </div>
      </main>
    </div>
  )
}
