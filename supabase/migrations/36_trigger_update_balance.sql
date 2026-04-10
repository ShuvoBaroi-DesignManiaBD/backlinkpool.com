-- Create a function to add the order price to the publisher's balance when an order is completed
CREATE OR REPLACE FUNCTION public.update_publisher_balance_on_completion()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if the order status changed to 'Completed'
  IF NEW.status = 'Completed' AND OLD.status IS DISTINCT FROM 'Completed' THEN
    -- Make sure we have a publisher_id and price
    IF NEW.publisher_id IS NOT NULL AND NEW.price IS NOT NULL THEN
      -- Update the balance in the profiles table by finding the associated profile_id
      UPDATE public.profiles
      SET balance = COALESCE(balance, 0) + NEW.price
      WHERE id = (
        SELECT profile_id 
        FROM public.publishers 
        WHERE id = NEW.publisher_id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger on the orders table
DROP TRIGGER IF EXISTS on_order_completed_update_balance ON public.orders;

CREATE TRIGGER on_order_completed_update_balance
  AFTER UPDATE OF status ON public.orders
  FOR EACH ROW
  EXECUTE PROCEDURE public.update_publisher_balance_on_completion();
