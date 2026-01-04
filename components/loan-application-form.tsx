"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Calculator } from "lucide-react"
import { springBootApi, type SpringBootLoanRequest } from "@/lib/spring-boot-api"

interface LoanApplicationFormProps {
  userId: string
}

export function LoanApplicationForm({ userId }: LoanApplicationFormProps) {
  const [amount, setAmount] = useState("")
  const [termMonths, setTermMonths] = useState("")
  const [purpose, setPurpose] = useState("")
  const [employmentStatus, setEmploymentStatus] = useState("")
  const [annualIncome, setAnnualIncome] = useState("")
  const [creditScore, setCreditScore] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showCalculation, setShowCalculation] = useState(false)
  const router = useRouter()

  // Simulate loan approval algorithm
  const calculateLoanDetails = (loanAmount: number, income: number, term: number) => {
    // Base interest rate
    let interestRate = 8.5

    // Adjust rate based on income
    if (income >= 100000) {
      interestRate -= 1.5
    } else if (income >= 50000) {
      interestRate -= 0.5
    }

    // Adjust rate based on term
    if (term > 24) {
      interestRate += 1
    }

    // Calculate monthly payment
    const monthlyRate = interestRate / 100 / 12
    const monthlyPayment =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1)
    const totalPayable = monthlyPayment * term

    // Approval logic
    const monthlyIncome = income / 12
    const debtToIncomeRatio = monthlyPayment / monthlyIncome

    const approved = debtToIncomeRatio <= 0.4 && loanAmount <= income * 3

    return {
      interestRate: Number(interestRate.toFixed(2)),
      monthlyPayment: Number(monthlyPayment.toFixed(2)),
      totalPayable: Number(totalPayable.toFixed(2)),
      approved,
      rejectionReason: !approved
        ? debtToIncomeRatio > 0.4
          ? "Monthly payment exceeds 40% of income"
          : "Loan amount exceeds 3x annual income"
        : null,
    }
  }

  const handleCalculate = () => {
    const amountNum = Number.parseFloat(amount)
    const incomeNum = Number.parseFloat(annualIncome)
    const termNum = Number.parseInt(termMonths)

    if (isNaN(amountNum) || isNaN(incomeNum) || isNaN(termNum)) {
      setError("Please fill in all required fields")
      return
    }

    setShowCalculation(true)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const amountNum = Number.parseFloat(amount)
      const incomeNum = Number.parseFloat(annualIncome)
      const termNum = Number.parseInt(termMonths)
      const creditScoreNum = Number.parseInt(creditScore) || 650

      if (isNaN(amountNum) || amountNum <= 0) {
        throw new Error("Please enter a valid loan amount")
      }

      if (isNaN(incomeNum) || incomeNum <= 0) {
        throw new Error("Please enter a valid annual income")
      }

      if (isNaN(termNum) || termNum <= 0) {
        throw new Error("Please enter a valid loan term")
      }

      const loanRequest: SpringBootLoanRequest = {
        amount: amountNum,
        termMonths: termNum,
        purpose,
        employmentStatus,
        annualIncome: incomeNum,
        creditScore: creditScoreNum,
      }

      const response = await springBootApi.applyForLoan(loanRequest)

      console.log("[v0] Loan application response:", response)

      setSuccess(true)

      setTimeout(() => {
        router.push("/loans")
      }, 2000)
    } catch (err: unknown) {
      console.error("[v0] Loan application error:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const calculation =
    showCalculation && amount && annualIncome && termMonths
      ? calculateLoanDetails(Number.parseFloat(amount), Number.parseFloat(annualIncome), Number.parseInt(termMonths))
      : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Application Details</CardTitle>
        <CardDescription>{"We'll review your application instantly using Spring Boot backend"}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Loan Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="10000"
                step="100"
                min="1000"
                max="1000000"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  setShowCalculation(false)
                }}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="term">Loan Term (Months)</Label>
              <Input
                id="term"
                type="number"
                placeholder="24"
                min="6"
                max="360"
                value={termMonths}
                onChange={(e) => {
                  setTermMonths(e.target.value)
                  setShowCalculation(false)
                }}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Loan Purpose</Label>
            <Textarea
              id="purpose"
              placeholder="e.g., Home renovation, Business expansion, Education"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="employment">Employment Status</Label>
              <Select value={employmentStatus} onValueChange={setEmploymentStatus} required>
                <SelectTrigger id="employment">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="employed">Employed</SelectItem>
                  <SelectItem value="self-employed">Self-Employed</SelectItem>
                  <SelectItem value="unemployed">Unemployed</SelectItem>
                  <SelectItem value="retired">Retired</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="income">Annual Income ($)</Label>
              <Input
                id="income"
                type="number"
                placeholder="50000"
                step="1000"
                min="0"
                value={annualIncome}
                onChange={(e) => {
                  setAnnualIncome(e.target.value)
                  setShowCalculation(false)
                }}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="credit-score">Credit Score (Optional)</Label>
            <Input
              id="credit-score"
              type="number"
              placeholder="650"
              min="300"
              max="850"
              value={creditScore}
              onChange={(e) => setCreditScore(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Leave blank to use default score (650)</p>
          </div>

          <Button type="button" variant="outline" className="w-full gap-2 bg-transparent" onClick={handleCalculate}>
            <Calculator className="h-4 w-4" />
            Calculate Loan Details
          </Button>

          {calculation && (
            <Card className={calculation.approved ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}>
              <CardHeader>
                <CardTitle className={calculation.approved ? "text-green-900" : "text-red-900"}>
                  {calculation.approved ? "Pre-Approved!" : "Not Approved"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {calculation.approved ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Interest Rate:</span>
                      <span className="text-sm">{calculation.interestRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Monthly Payment:</span>
                      <span className="text-sm font-semibold">${calculation.monthlyPayment.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Total Payable:</span>
                      <span className="text-sm">${calculation.totalPayable.toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-red-900">{calculation.rejectionReason}</p>
                )}
              </CardContent>
            </Card>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-50 text-green-900 border-green-200">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>Application submitted successfully via Spring Boot! Redirecting...</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Submitting..." : "Submit Application"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
