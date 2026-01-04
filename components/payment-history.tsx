import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Send, TrendingDown, TrendingUp } from "lucide-react"

interface Transaction {
  id: string
  type: string
  amount: number
  description: string | null
  status: string
  created_at: string
  recipient_wallet_id: string | null
}

interface PaymentHistoryProps {
  transactions: Transaction[]
}

export function PaymentHistory({ transactions }: PaymentHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment History</CardTitle>
        <CardDescription>Your sent and received payments</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <Send className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground font-medium">No payments yet</p>
            <p className="text-sm text-muted-foreground mt-2">Send your first payment using the form on the right</p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full ${
                      transaction.type === "transfer_in" ? "bg-green-100" : "bg-red-100"
                    }`}
                  >
                    {transaction.type === "transfer_in" ? (
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    ) : (
                      <TrendingDown className="h-6 w-6 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">
                      {transaction.type === "transfer_in" ? "Payment Received" : "Payment Sent"}
                    </p>
                    <p className="text-sm text-muted-foreground">{transaction.description || "No description"}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(transaction.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-lg font-semibold ${
                      transaction.type === "transfer_in" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {transaction.type === "transfer_in" ? "+" : "-"}${Number(transaction.amount).toFixed(2)}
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
