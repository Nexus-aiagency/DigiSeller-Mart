import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";

export const Route = createFileRoute("/_authenticated")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex" }],
  }),
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { user, loading } = useSession();

  if (loading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-[1440px] px-5 py-20 text-center text-sm text-muted-foreground md:px-8">
          Verifying your session…
        </div>
      </PageShell>
    );
  }

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-5 py-20 text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full glass">
            <Lock className="size-6 text-primary" aria-hidden />
          </div>
          <h1 className="font-display text-2xl font-bold">Sign in required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please sign in to access your purchased digital assets and license records.
          </p>
          <Button asChild variant="brand" className="mt-6 rounded-full">
            <Link to="/auth">Sign in</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  return <Outlet />;
}
