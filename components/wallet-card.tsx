import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, TrendingUp } from "lucide-react"

interface WalletCardProps {
  wallet: {
    id: string
    balance: number
    currency: string
    status: string
    created_at: string
  } | null
}

export function WalletCard({ wallet }: WalletCardProps) {
  return (
    <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium">Available Balance</CardTitle>
          <Wallet className="h-6 w-6 opacity-80" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-4xl font-bold">${wallet ? Number(wallet.balance).toFixed(2) : "0.00"}</p>
          <p className="text-sm opacity-80 mt-1">{wallet?.currency || "USD"}</p>
        </div>
        <div className="flex items-center gap-2 text-sm opacity-90">
          <TrendingUp className="h-4 w-4" />
          <span>Account Status: {wallet?.status === "active" ? "Active" : "Inactive"}</span>
        </div>
      </CardContent>
    </Card>
  )
}
