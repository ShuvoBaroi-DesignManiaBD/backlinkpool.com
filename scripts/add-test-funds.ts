const Stripe = require("stripe");

// Load environment variables
// dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-01-28.clover",
});

async function topUpTestBalance() {
  try {
    console.log(
      "Creating test charge to add funds to AVAILABLE platform balance...",
    );

    // Create a charge using the specific token that skips the pending period
    // 'tok_bypassPending' maps exactly to the 4000 0000 0000 0077 card in Stripe Test Mode
    const charge = await stripe.charges.create({
      amount: 100000, // 1,000.00 EUR
      currency: "eur",
      source: "tok_bypassPending",
      description: "Test platform balance top-up for payouts",
    });

    console.log(
      "✅ Success! Added €1,000.00 to your AVAILABLE platform test balance.",
    );
    console.log("Charge ID:", charge.id);
    console.log(
      "\nYou should now be able to execute publisher payouts successfully!",
    );
  } catch (error) {
    console.error("❌ Error adding test funds:", error.message);
  }
}

topUpTestBalance();
