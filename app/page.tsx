import InvitationExperience from "./invitation-experience";
import { isDemoMode } from "../lib/runtime-mode";

export const dynamic = "force-dynamic";

export default function Home() {
  return <InvitationExperience demoMode={isDemoMode()} />;
}
