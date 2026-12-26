import SettingsShell from "@/app/components/SettingsShell";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import useAuthStore from "@/app/store/authStore";
import { EvalsScreen } from "@/src/features/evals";

export default function EvalsPage() {
  const isReady = useAuthGuard();
  const { userType, userEmail } = useAuthStore();

  if (!isReady) return null;

  // UX gate only — the underlying ledger is the public gnw-gold-evals repo.
  if (userType !== "superuser") {
    return (
      <SettingsShell activePath="/evals">
        <div className="flex items-center justify-center min-h-full px-4">
          <div className="flex flex-col items-center gap-2 max-w-md text-center">
            <h2 className="text-lg font-semibold">Superuser access required</h2>
            <p className="text-muted-foreground">
              You are signed in as {userEmail ?? "an unknown user"}, but the
              evals dashboard is only available to GNW superusers.
            </p>
          </div>
        </div>
      </SettingsShell>
    );
  }

  return (
    <SettingsShell activePath="/evals">
      <EvalsScreen />
    </SettingsShell>
  );
}
