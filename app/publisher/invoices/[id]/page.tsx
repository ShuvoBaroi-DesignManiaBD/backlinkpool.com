import { Metadata } from "next";
import { AnimatedLayout } from "@/components/animated-layout";
import InvoiceDetail from "./invoice-detail";

export const metadata: Metadata = {
  title: "Invoice Details",
  description: "View invoice details",
};

export default function InvoicePage({ params }: { params: { id: string } }) {
  return (
    <AnimatedLayout>
      <InvoiceDetail invoiceId={params.id} />
    </AnimatedLayout>
  );
}
