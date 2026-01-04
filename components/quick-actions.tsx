"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownLeft, Send, FileText } from "lucide-react"
import { useRouter } from "next/navigation"

export function QuickActions() {
  const router = useRouter()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Manage your finances quickly</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Button
          className="justify-start bg-transparent"
          variant="outline"
          onClick={() => router.push("/wallet?action=deposit")}
        >
          <ArrowDownLeft className="mr-2 h-4 w-4" />
          Deposit Money
        </Button>
        <Button
          className="justify-start bg-transparent"
          variant="outline"
          onClick={() => router.push("/wallet?action=withdraw")}
        >
          <ArrowUpRight className="mr-2 h-4 w-4" />
          Withdraw Money
        </Button>
        <Button className="justify-start bg-transparent" variant="outline" onClick={() => router.push("/payments")}>
          <Send className="mr-2 h-4 w-4" />
          Send Payment
        </Button>
        <Button className="justify-start bg-transparent" variant="outline" onClick={() => router.push("/loans/apply")}>
          <FileText className="mr-2 h-4 w-4" />
          Apply for Loan
        </Button>
      </CardContent>
    </Card>
  )
}
