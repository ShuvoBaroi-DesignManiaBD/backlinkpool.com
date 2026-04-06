import { ReactNode } from "react";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default function LogoutLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
