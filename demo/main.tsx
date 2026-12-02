import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import InvitationExperience from "../app/invitation-experience";
import "../app/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <InvitationExperience demoMode />
  </StrictMode>,
);
