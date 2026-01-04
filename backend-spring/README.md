# Banking Service - Spring Boot Microservice

This is a Spring Boot microservice that handles complex banking operations with ACID transaction management.

## Features

- **Spring Security with JWT** - Secure API authentication
- **Spring Data JPA** - Database operations with PostgreSQL
- **Transaction Management** - ACID compliance for financial operations
- **RESTful APIs** - Clean API design for banking services

## Prerequisites

- Java 17 or higher
- Maven 3.8+
- PostgreSQL database (uses same DB as Supabase)

## Setup

1. **Set Environment Variables:**

```bash
export POSTGRES_URL="your-postgres-url"
export POSTGRES_USER="your-username"
export POSTGRES_PASSWORD="your-password"
export JWT_SECRET="your-256-bit-secret-key"
```

2. **Build the project:**

```bash
cd backend-spring
mvn clean install
```

3. **Run the application:**

```bash
mvn spring-boot:run
```

The service will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Authenticate user and get JWT token
- `POST /api/auth/validate` - Validate JWT token

### Loans
- `POST /api/loans/apply` - Apply for a loan (with transaction management)
- `GET /api/loans` - Get user's loan applications
- `GET /api/loans/{id}` - Get specific loan details

### Payments
- `POST /api/payments/transfer` - Transfer money between users (ACID compliant)
- `GET /api/payments/history` - Get payment history

### Wallet
- `GET /api/wallet/balance` - Get current balance
- `POST /api/wallet/deposit` - Deposit funds
- `POST /api/wallet/withdraw` - Withdraw funds

## Architecture

This microservice works alongside the Next.js frontend and Supabase:
- **Next.js** - Frontend and routing
- **Supabase** - Authentication, real-time features, and direct database queries
- **Spring Boot** - Complex business logic, transaction management, and critical financial operations

## Development

To run in development mode with hot reload:

```bash
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"
```

## Testing

Run tests with:

```bash
mvn test
