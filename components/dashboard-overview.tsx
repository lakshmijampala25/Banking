import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, TrendingUp, CreditCard, AlertCircle } from "lucide-react"

interface DashboardOverviewProps {
  wallet: {
    balance: number
    currency: string
    status: string
  } | null
  loans: Array<{
    amount: number
    amount_paid: number
    status: string
  }>
}

export function DashboardOverview({ wallet, loans }: DashboardOverviewProps) {
  const totalLoanAmount = loans.reduce((sum, loan) => sum + Number(loan.amount), 0)
  const totalPaid = loans.reduce((sum, loan) => sum + Number(loan.amount_paid), 0)
  const outstandingBalance = totalLoanAmount - totalPaid

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{wallet ? `$${Number(wallet.balance).toFixed(2)}` : "$0.00"}</div>
          <p className="text-xs text-muted-foreground mt-1">{wallet?.status === "active" ? "Active" : "Inactive"}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{loans.length}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {loans.length === 0 ? "No active loans" : `Total: $${totalLoanAmount.toFixed(2)}`}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${outstandingBalance.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {loans.length > 0 ? `Paid: $${totalPaid.toFixed(2)}` : "No outstanding debt"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">750</div>
          <p className="text-xs text-muted-foreground mt-1">Good standing</p>
        </CardContent>
      </Card>
    </div>
  )
}
