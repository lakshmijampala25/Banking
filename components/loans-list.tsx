import type React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, CheckCircle, XCircle, Clock, DollarSign, AlertCircle } from "lucide-react"

interface Loan {
  id: string
  amount: number
  interest_rate: number
  term_months: number
  monthly_payment: number
  total_payable: number
  amount_paid: number
  purpose: string
  status: string
  application_date: string
  rejection_reason: string | null
}

interface LoansListProps {
  loans: Loan[]
}

export function LoansList({ loans }: LoansListProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
      case "active":
      case "disbursed":
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-600" />
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600" />
      default:
        return <FileText className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 border-green-200"
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "active":
      case "disbursed":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "completed":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div>
      {loans.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground font-medium">No loan applications yet</p>
            <p className="text-sm text-muted-foreground mt-2">Apply for your first loan to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {loans.map((loan) => (
            <Card key={loan.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      {getStatusIcon(loan.status)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">${Number(loan.amount).toFixed(2)}</CardTitle>
                      <CardDescription className="line-clamp-1">{loan.purpose}</CardDescription>
                    </div>
                  </div>
                  <Badge className={getStatusColor(loan.status)} variant="outline">
                    {loan.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {loan.status === "rejected" && loan.rejection_reason && (
                  <Alert className="bg-red-50 border-red-200">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-900 text-sm">{loan.rejection_reason}</AlertDescription>
                  </Alert>
                )}

                {loan.status !== "rejected" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Interest Rate</p>
                      <p className="text-sm font-semibold">{loan.interest_rate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Term</p>
                      <p className="text-sm font-semibold">{loan.term_months} months</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Monthly Payment</p>
                      <p className="text-sm font-semibold flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {Number(loan.monthly_payment).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Total Payable</p>
                      <p className="text-sm font-semibold flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {Number(loan.total_payable).toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}

                {(loan.status === "active" || loan.status === "disbursed") && (
                  <div className="pt-2 border-t">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Paid</span>
                      <span className="font-medium">
                        ${Number(loan.amount_paid).toFixed(2)} / ${Number(loan.total_payable).toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min((Number(loan.amount_paid) / Number(loan.total_payable)) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t text-xs text-muted-foreground">
                  Applied: {new Date(loan.application_date).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function Alert({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-lg border p-3 ${className}`}>{children}</div>
}

function AlertDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}
