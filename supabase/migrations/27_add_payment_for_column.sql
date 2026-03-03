-- Add payment_for column to transactions table
ALTER TABLE public.transactions 
ADD COLUMN IF NOT EXISTS payment_for TEXT CHECK (payment_for IN ('subscription', 'topup', 'order', 'refund', 'other')) DEFAULT 'other';

-- Update existing transactions based on type/description (optional best effort)
UPDATE public.transactions 
SET payment_for = 'topup' 
WHERE type = 'credit' AND description ILIKE '%top-up%';

UPDATE public.transactions 
SET payment_for = 'subscription' 
WHERE type = 'debit' AND description ILIKE '%subscription%';
