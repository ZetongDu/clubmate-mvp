import { MobileShell } from "@/components/layout/mobile-shell";
import { requireUser } from "@/lib/auth";

export default async function StudentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  return <MobileShell user={user}>{children}</MobileShell>;
}
