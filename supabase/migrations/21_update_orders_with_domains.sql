
-- Ensure orders table has content and other fields
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS type TEXT CHECK (type IN ('article-posting', 'link-insertion')),
ADD COLUMN IF NOT EXISTS content_type TEXT CHECK (content_type IN ('client-provided', 'ai-generated', 'copywriter')),
ADD COLUMN IF NOT EXISTS content TEXT,
ADD COLUMN IF NOT EXISTS requirements TEXT;

-- Add domain_id to orders referencing domains table
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS domain_id UUID REFERENCES public.domains(id);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_orders_domain_id ON public.orders(domain_id);
