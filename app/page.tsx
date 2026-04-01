import { HomeShell } from "@/app/components/home-shell";
import { getServerEnv } from "@/lib/env";

export default function Home() {
  const { turnstileSiteKey } = getServerEnv();

  return <HomeShell turnstileSiteKey={turnstileSiteKey} />;
}

