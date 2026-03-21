-- Fix: Ensure no records have a NULL post_price.
-- The previous script skipped rows where 'rank' was NULL, leaving their prices as NULL.
-- This script updates any remaining NULL prices based on their current rank,
-- and assigns a default base price of $5.00 if the rank is NULL.

UPDATE public.domains
SET post_price = CASE
    WHEN rank IS NULL THEN 5.00
    WHEN rank < 30 THEN 5.00
    WHEN rank >= 30 AND rank < 40 THEN 15.00
    WHEN rank >= 40 AND rank < 50 THEN 30.00
    WHEN rank >= 50 AND rank < 60 THEN 60.00
    WHEN rank >= 60 AND rank < 70 THEN 100.00
    WHEN rank >= 70 AND rank < 80 THEN 150.00
    WHEN rank >= 80 AND rank < 90 THEN 250.00
    WHEN rank >= 90 THEN 500.00
    ELSE 5.00 
END
WHERE post_price IS NULL;
