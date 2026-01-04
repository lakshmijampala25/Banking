// Spring Boot API client configuration and helper functions

const SPRING_BOOT_API_URL = process.env.NEXT_PUBLIC_SPRING_BOOT_API_URL || "http://localhost:8080"

export interface SpringBootAuthResponse {
  token: string
  userId: string
  email: string
  expiresIn: number
}

export interface SpringBootLoanRequest {
  amount: number
  termMonths: number
  purpose: string
  employmentStatus: string
  annualIncome: number
  creditScore: number
}

export interface SpringBootLoanResponse {
  id: string
  userId: string
  amount: number
  interestRate: number
  termMonths: number
  monthlyPayment: number
  status: string
  purpose: string
  employmentStatus: string
  annualIncome: number
  creditScore: number
  rejectionReason: string | null
  disbursedAt: string | null
  createdAt: string
}

export interface SpringBootTransferRequest {
  recipientEmail: string
  amount: number
  description?: string
}

export interface SpringBootTransactionResponse {
  id: string
  userId: string
  type: string
  amount: number
  balanceAfter: number
  description: string
  recipientId: string | null
  recipientEmail: string | null
  status: string
  createdAt: string
}

export interface SpringBootWalletBalance {
  walletId: string
  userId: string
  balance: number
  currency: string
}

class SpringBootApiClient {
  private baseUrl: string
  private token: string | null = null

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  setToken(token: string) {
    this.token = token
  }

  clearToken() {
    this.token = null
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Request failed" }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // Authentication
  async login(email: string, userId: string): Promise<SpringBootAuthResponse> {
    return this.request<SpringBootAuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, userId }),
    })
  }

  async validateToken(): Promise<boolean> {
    try {
      return await this.request<boolean>("/api/auth/validate")
    } catch {
      return false
    }
  }

  // Loans
  async applyForLoan(request: SpringBootLoanRequest): Promise<SpringBootLoanResponse> {
    return this.request<SpringBootLoanResponse>("/api/loans/apply", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async getUserLoans(): Promise<SpringBootLoanResponse[]> {
    return this.request<SpringBootLoanResponse[]>("/api/loans")
  }

  async getLoanById(loanId: string): Promise<SpringBootLoanResponse> {
    return this.request<SpringBootLoanResponse>(`/api/loans/${loanId}`)
  }

  // Payments
  async transferMoney(request: SpringBootTransferRequest): Promise<SpringBootTransactionResponse> {
    return this.request<SpringBootTransactionResponse>("/api/payments/transfer", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async deposit(amount: number, description?: string): Promise<SpringBootTransactionResponse> {
    return this.request<SpringBootTransactionResponse>("/api/payments/deposit", {
      method: "POST",
      body: JSON.stringify({ amount, description }),
    })
  }

  async withdraw(amount: number, description?: string): Promise<SpringBootTransactionResponse> {
    return this.request<SpringBootTransactionResponse>("/api/payments/withdraw", {
      method: "POST",
      body: JSON.stringify({ amount, description }),
    })
  }

  async getTransactionHistory(): Promise<SpringBootTransactionResponse[]> {
    return this.request<SpringBootTransactionResponse[]>("/api/payments/history")
  }

  // Wallet
  async getWalletBalance(): Promise<SpringBootWalletBalance> {
    return this.request<SpringBootWalletBalance>("/api/wallet/balance")
  }

  // Health check
  async healthCheck(): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/auth/health`)
    return response.text()
  }
}

export const springBootApi = new SpringBootApiClient(SPRING_BOOT_API_URL)
