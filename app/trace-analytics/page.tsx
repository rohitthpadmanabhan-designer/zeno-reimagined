import SettingsShell from "@/app/components/SettingsShell";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import useAuthStore from "@/app/store/authStore";
import { TraceAnalyticsScreen } from "@/src/features/trace-analytics";

export default function TraceAnalyticsPage() {
  const isReady = useAuthGuard();
  const { userType, userEmail } = useAuthStore();

  if (!isReady) return null;

  // UX gate only — the Zeno trace endpoints enforce superuser server-side.
  if (userType !== "superuser") {
    return (
      <SettingsShell activePath="/trace-analytics">
        <div className="flex items-center justify-center min-h-full px-4">
          <div className="flex flex-col items-center gap-2 max-w-md text-center">
            <h2 className="text-lg font-semibold">Superuser access required</h2>
            <p className="text-muted-foreground">
              You are signed in as {userEmail ?? "an unknown user"}, but trace
              analytics is only available to GNW superusers.
            </p>
          </div>
        </div>
      </SettingsShell>
    );
  }

  return (
    <SettingsShell activePath="/trace-analytics">
      <TraceAnalyticsScreen />
    </SettingsShell>
  );
}
