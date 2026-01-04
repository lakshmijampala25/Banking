# Spring Boot Integration Guide

This guide explains how the Next.js frontend integrates with the Spring Boot microservice.

## Architecture Overview

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Next.js App   │ ◄────► │  Spring Boot API  │ ◄────► │   PostgreSQL    │
│   (Frontend)    │         │  (Microservice)   │         │   (Database)    │
└─────────────────┘         └──────────────────┘         └─────────────────┘
        │                            │
        │                            │
        └────────► Supabase Auth ◄───┘
```

### Component Responsibilities:

1. **Next.js Frontend**
   - User interface and routing
   - Supabase authentication (email/password)
   - API calls to Spring Boot for business logic
   - Real-time features via Supabase (optional)

2. **Spring Boot Microservice**
   - Complex business logic (loan approval algorithm)
   - ACID-compliant transactions (money transfers)
   - JWT authentication (separate from Supabase)
   - Direct PostgreSQL access via JPA

3. **Supabase**
   - User authentication only
   - Can still be used for simple queries
   - Real-time subscriptions (optional)

4. **PostgreSQL**
   - Shared database (same one used by Supabase)
   - Accessed by both Supabase and Spring Boot

## Setup Instructions

### 1. Environment Variables

**Next.js (.env.local):**
```bash
# Existing Supabase variables
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-key

# Add Spring Boot API URL
NEXT_PUBLIC_SPRING_BOOT_API_URL=http://localhost:8080
```

**Spring Boot (.env):**
```bash
# Use same PostgreSQL database as Supabase
POSTGRES_URL=your-postgres-url
POSTGRES_USER=your-postgres-user
POSTGRES_PASSWORD=your-postgres-password

# JWT secret for Spring Boot (different from Supabase)
JWT_SECRET=your-256-bit-secret-key

# CORS - allow your Next.js app
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://your-app.vercel.app
```

### 2. Start Both Services

**Terminal 1 - Spring Boot:**
```bash
cd backend-spring
mvn spring-boot:run
```

**Terminal 2 - Next.js:**
```bash
npm run dev
```

## Authentication Flow

1. User logs in via Supabase Auth (Next.js)
2. Frontend gets Supabase user ID and email
3. Frontend calls Spring Boot `/api/auth/login` with user credentials
4. Spring Boot returns a JWT token (separate from Supabase)
5. Frontend stores Spring Boot JWT and uses it for all API calls
6. Spring Boot validates JWT on each request

**Implementation:**
```typescript
// Automatic authentication on login
import { useSpringBootAuth } from '@/lib/use-spring-boot-auth'

function MyComponent() {
  const { isAuthenticated, isLoading } = useSpringBootAuth()
  
  // Spring Boot API is automatically authenticated
  // when user is logged in with Supabase
}
```

## API Integration Examples

### Loan Application (Spring Boot)

```typescript
import { springBootApi } from '@/lib/spring-boot-api'

// Apply for loan via Spring Boot
const response = await springBootApi.applyForLoan({
  amount: 10000,
  termMonths: 24,
  purpose: "Home renovation",
  employmentStatus: "employed",
  annualIncome: 75000,
  creditScore: 720
})

// Spring Boot handles:
// - Loan approval algorithm
// - Interest rate calculation
// - Automatic fund disbursement to wallet (ACID transaction)
```

### Money Transfer (Spring Boot)

```typescript
import { springBootApi } from '@/lib/spring-boot-api'

// Transfer money via Spring Boot (ACID compliant)
const response = await springBootApi.transferMoney({
  recipientEmail: "recipient@email.com",
  amount: 100.50,
  description: "Payment for services"
})

// Spring Boot ensures:
// - Both wallets are locked during transfer
// - Either both operations succeed or both fail
// - No partial transfers or race conditions
```

### Wallet Operations (Spring Boot)

```typescript
// Get balance
const balance = await springBootApi.getWalletBalance()

// Deposit
await springBootApi.deposit(500, "Monthly paycheck")

// Withdraw
await springBootApi.withdraw(200, "ATM withdrawal")

// Transaction history
const history = await springBootApi.getTransactionHistory()
```

## Benefits of This Architecture

### Why Use Spring Boot for Loans & Payments?

1. **ACID Transactions**
   - Money transfers are atomic (all-or-nothing)
   - Prevents partial transfers or inconsistent states
   - Pessimistic locking prevents race conditions

2. **Complex Business Logic**
   - Sophisticated loan approval algorithms
   - Interest rate calculations
   - Regulatory compliance (banking rules)

3. **Type Safety**
   - Java's strong typing catches errors at compile time
   - Better for financial calculations

4. **Transaction Management**
   - `@Transactional` annotation ensures data consistency
   - Automatic rollback on errors
   - Database-level isolation

5. **Performance**
   - Direct database access (no Supabase overhead)
   - Optimized for complex queries
   - Connection pooling

### When to Use Supabase vs Spring Boot

**Use Supabase for:**
- Simple CRUD operations
- Real-time features (subscriptions)
- Quick prototyping
- Direct client-side queries

**Use Spring Boot for:**
- Financial transactions
- Complex business logic
- Multi-step operations requiring ACID guarantees
- Sensitive operations requiring extra validation

## Testing

### Test Spring Boot API

```bash
# Health check
curl http://localhost:8080/api/auth/health

# Login (get JWT token)
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","userId":"uuid-here"}'

# Apply for loan (use token from login)
curl -X POST http://localhost:8080/api/loans/apply \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "amount": 10000,
    "termMonths": 24,
    "purpose": "Home renovation",
    "employmentStatus": "employed",
    "annualIncome": 75000,
    "creditScore": 720
  }'
```

## Deployment

### Deploy Spring Boot

**Option 1: Vercel (via Docker)**
1. Add Dockerfile to backend-spring
2. Deploy via Vercel CLI

**Option 2: Heroku**
```bash
cd backend-spring
heroku create your-banking-api
git push heroku main
```

**Option 3: AWS/GCP/Azure**
- Build JAR: `mvn clean package`
- Deploy JAR to cloud platform

### Update Frontend URL

After deploying Spring Boot, update Next.js environment variable:
```bash
NEXT_PUBLIC_SPRING_BOOT_API_URL=https://your-banking-api.herokuapp.com
```

## Troubleshooting

### CORS Errors
- Check `CORS_ALLOWED_ORIGINS` in Spring Boot
- Ensure Next.js URL is included

### Authentication Failures
- Verify JWT token is being sent in Authorization header
- Check token expiration (24 hours by default)
- Ensure user exists in both Supabase and PostgreSQL profiles table

### Database Connection
- Confirm Spring Boot and Supabase use same PostgreSQL database
- Check database credentials in Spring Boot .env

### Transaction Failures
- Check database logs for deadlocks
- Verify table structure matches JPA entities
- Ensure Row Level Security doesn't block Spring Boot queries

## Migration Path

If you want to gradually migrate from Supabase to Spring Boot:

1. **Phase 1**: Keep using Supabase for everything ✓ (Current)
2. **Phase 2**: Move loans to Spring Boot ✓ (Implemented)
3. **Phase 3**: Move payments to Spring Boot ✓ (Implemented)
4. **Phase 4**: Move wallet operations to Spring Boot (Optional)
5. **Phase 5**: Keep Supabase for auth only (Recommended)

You can use both systems simultaneously!
