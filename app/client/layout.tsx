import { ClientSidebar } from "./components/client-sidebar";
import { ClientHeader } from "./components/client-header";
import ProtectedRoute from "@/components/protected-route";
import { CartProvider } from "./components/cart-provider";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <CartProvider>
        <div className="fixed inset-0 flex overflow-hidden bg-gray-50/40 dark:bg-zinc-900/40">
          <ClientSidebar />
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <ClientHeader />
            <main className="flex-1 overflow-y-auto p-6 md:p-10 w-full">
              {children}
            </main>
          </div>
        </div>
      </CartProvider>
    </ProtectedRoute>
  );
}
