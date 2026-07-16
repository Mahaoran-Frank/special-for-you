import AdminView from "./view";
import { notFound } from "next/navigation";
import { isDemoMode } from "../../lib/runtime-mode";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (isDemoMode()) notFound();
  return <AdminView />;
}
