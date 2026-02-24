# Stripe Integration Plan

## Goal
Integrate Stripe for wallet top-ups in the client dashboard (`/client/wallet`).

## Steps

### 1. Install Dependencies
- Install `stripe` (server-side) and `@stripe/stripe-js` + `@stripe/react-stripe-js` (client-side).

### 2. Backend Implementation
#### A. Create Payment Intent API (`app/api/create-payment-intent/route.ts`)
- **Method**: `POST`
- **Input**: `{ amount: number }` (amount in EUR)
- **Logic**:
  - Authenticate the user.
  - Create a Stripe PaymentIntent.
  - Set metadata with `userId`.
  - Return `{ clientSecret }`.

#### B. Handle Stripe Webhooks (`app/api/webhooks/stripe/route.ts`)
- **Method**: `POST`
- **Logic**:
  - Verify the Stripe signature using `STRIPE_WEBHOOK_SECRET`.
  - Listen for `payment_intent.succeeded`.
  - On success:
    - Update `profiles.balance` (increment by amount).
    - Insert a record into `transactions` (type: 'credit', status: 'Completed').

### 3. Frontend Implementation
#### A. Create Checkout Component (`app/client/wallet/components/checkout-form.tsx`)
- Use Stripe's `PaymentElement`.
- Handle payment submission.
- Show success/error states.

#### B. Update Wallet Page (`app/client/wallet/page.tsx`)
- Add state for `clientSecret`.
- When user clicks "Add Funds" (preset or custom):
  - Call `/api/create-payment-intent`.
  - Set `clientSecret` and show the `CheckoutForm` in a modal or dialog.
- Refresh balance and transaction history after successful payment.

### 4. Environment Variables
- User needs to add:
  - `STRIPE_SECRET_KEY`
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
  - `STRIPE_WEBHOOK_SECRET`
