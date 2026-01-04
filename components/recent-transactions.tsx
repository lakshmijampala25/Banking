import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight, ArrowDownLeft, Send } from "lucide-react"

interface Transaction {
  id: string
  type: string
  amount: number
  description: string | null
  status: string
  created_at: string
}

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const getIcon = (type: string) => {
    if (type === "deposit") return <ArrowDownLeft className="h-4 w-4 text-green-600" />
    if (type === "withdrawal") return <ArrowUpRight className="h-4 w-4 text-red-600" />
    return <Send className="h-4 w-4 text-blue-600" />
  }

  const getAmountColor = (type: string) => {
    if (type === "deposit" || type === "transfer_in" || type === "loan_disbursement") return "text-green-600"
    return "text-red-600"
  }

  const getSign = (type: string) => {
    if (type === "deposit" || type === "transfer_in" || type === "loan_disbursement") return "+"
    return "-"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Your latest financial activity</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No transactions yet</p>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    {getIcon(transaction.type)}
                  </div>
                  <div>
                    <p className="text-sm font-medium capitalize">{transaction.type.replace("_", " ")}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${getAmountColor(transaction.type)}`}>
                    {getSign(transaction.type)}${Number(transaction.amount).toFixed(2)}
                  </p>
                  <Badge variant={transaction.status === "completed" ? "default" : "secondary"} className="text-xs">
                    {transaction.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
