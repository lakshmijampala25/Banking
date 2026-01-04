"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Send } from "lucide-react"
import { springBootApi, type SpringBootTransferRequest } from "@/lib/spring-boot-api"

interface PaymentFormProps {
  wallet: {
    id: string
    balance: number
    user_id: string
  } | null
  userId: string
}

export function PaymentForm({ wallet, userId }: PaymentFormProps) {
  const [recipientEmail, setRecipientEmail] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!wallet) {
      setError("Wallet not found")
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const amountNum = Number.parseFloat(amount)

      if (isNaN(amountNum) || amountNum <= 0) {
        throw new Error("Please enter a valid amount")
      }

      if (amountNum > Number(wallet.balance)) {
        throw new Error("Insufficient balance")
      }

      const transferRequest: SpringBootTransferRequest = {
        recipientEmail,
        amount: amountNum,
        description: description || undefined,
      }

      const response = await springBootApi.transferMoney(transferRequest)

      console.log("[v0] Transfer response:", response)

      setSuccess(true)
      setRecipientEmail("")
      setAmount("")
      setDescription("")

      setTimeout(() => {
        router.refresh()
      }, 1000)
    } catch (err: unknown) {
      console.error("[v0] Transfer error:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Send className="h-5 w-5" />
          <CardTitle>Send Payment</CardTitle>
        </div>
        <CardDescription>Transfer money via Spring Boot (ACID compliant)</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipient">Recipient Email</Label>
            <Input
              id="recipient"
              type="email"
              placeholder="recipient@email.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-amount">Amount</Label>
            <Input
              id="payment-amount"
              type="number"
              placeholder="0.00"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Available: ${wallet ? Number(wallet.balance).toFixed(2) : "0.00"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-description">Description (Optional)</Label>
            <Textarea
              id="payment-description"
              placeholder="What's this payment for?"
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
              <AlertDescription>Payment sent successfully via Spring Boot!</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Processing..." : "Send Payment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
