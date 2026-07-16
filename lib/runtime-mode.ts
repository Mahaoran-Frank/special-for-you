import { env } from "cloudflare:workers";

type RuntimeEnv = {
  APP_MODE?: string;
};

export function isDemoMode() {
  return (env as unknown as RuntimeEnv).APP_MODE === "demo";
}
