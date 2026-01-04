"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"

interface WalletActionsProps {
  walletId: string | undefined
  userId: string
}

export function WalletActions({ walletId, userId }: WalletActionsProps) {
  const [action, setAction] = useState<"deposit" | "withdraw">("deposit")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!walletId) {
      setError("Wallet not found")
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const supabase = createClient()
      const amountNum = Number.parseFloat(amount)

      if (isNaN(amountNum) || amountNum <= 0) {
        throw new Error("Please enter a valid amount")
      }

      // Get current wallet balance
      const { data: wallet } = await supabase.from("wallets").select("balance").eq("id", walletId).single()

      if (!wallet) {
        throw new Error("Wallet not found")
      }

      const currentBalance = Number(wallet.balance)

      // For withdrawal, check sufficient balance
      if (action === "withdraw" && currentBalance < amountNum) {
        throw new Error("Insufficient balance")
      }

      // Calculate new balance
      const newBalance = action === "deposit" ? currentBalance + amountNum : currentBalance - amountNum

      // Update wallet balance
      const { error: walletError } = await supabase.from("wallets").update({ balance: newBalance }).eq("id", walletId)

      if (walletError) throw walletError

      // Create transaction record
      const { error: transactionError } = await supabase.from("transactions").insert({
        wallet_id: walletId,
        user_id: userId,
        type: action,
        amount: amountNum,
        description: description || null,
        status: "completed",
      })

      if (transactionError) throw transactionError

      setSuccess(true)
      setAmount("")
      setDescription("")

      // Refresh the page to show updated data
      setTimeout(() => {
        router.refresh()
      }, 1000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet Actions</CardTitle>
        <CardDescription>Deposit or withdraw funds</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={action === "deposit" ? "default" : "outline"}
              onClick={() => setAction("deposit")}
              className="w-full"
            >
              Deposit
            </Button>
            <Button
              type="button"
              variant={action === "withdraw" ? "default" : "outline"}
              onClick={() => setAction("withdraw")}
              className="w-full"
            >
              Withdraw
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Add a note..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-50 text-green-900 border-green-200">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>Transaction completed successfully!</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Processing..." : `${action === "deposit" ? "Deposit" : "Withdraw"} Funds`}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
