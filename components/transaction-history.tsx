import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight, ArrowDownLeft, Send, RefreshCw } from "lucide-react"

interface Transaction {
  id: string
  type: string
  amount: number
  description: string | null
  status: string
  created_at: string
}

interface TransactionHistoryProps {
  transactions: Transaction[]
}

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <ArrowDownLeft className="h-5 w-5 text-green-600" />
      case "withdrawal":
        return <ArrowUpRight className="h-5 w-5 text-red-600" />
      case "transfer_in":
        return <Send className="h-5 w-5 rotate-180 text-blue-600" />
      case "transfer_out":
        return <Send className="h-5 w-5 text-blue-600" />
      case "loan_disbursement":
        return <RefreshCw className="h-5 w-5 text-purple-600" />
      case "loan_repayment":
        return <RefreshCw className="h-5 w-5 text-orange-600" />
      default:
        return <Send className="h-5 w-5 text-gray-600" />
    }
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
        <CardTitle>Transaction History</CardTitle>
        <CardDescription>All your wallet transactions</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No transactions yet</p>
            <p className="text-sm text-muted-foreground mt-2">
              {"Your transactions will appear here once you make a deposit or withdrawal"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    {getIcon(transaction.type)}
                  </div>
                  <div>
                    <p className="font-medium capitalize">{transaction.type.replace(/_/g, " ")}</p>
                    <p className="text-sm text-muted-foreground">{transaction.description || "No description"}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(transaction.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-semibold ${getAmountColor(transaction.type)}`}>
                    {getSign(transaction.type)}${Number(transaction.amount).toFixed(2)}
                  </p>
                  <Badge
                    variant={transaction.status === "completed" ? "default" : "secondary"}
                    className="text-xs mt-1"
                  >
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
