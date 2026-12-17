import {
  getAllBroadwaySnapshots,
  getBroadwayPicks,
} from "@/lib/broadway";
import BroadwayDashboard from "@/components/BroadwayDashboard";

export const dynamic = "force-dynamic";

export default function BroadwayPage() {
  const snapshots = getAllBroadwaySnapshots();
  const picks = getBroadwayPicks();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
          Projects · Broadway Analytics
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Broadway Grosses &amp; Capacity Dashboard
        </h1>
        <p className="max-w-3xl text-sm text-neutral-600 dark:text-neutral-400">
          Weekly box office performance, attendance, capacity utilization, and
          editorial picks for Broadway productions.
        </p>
      </div>

      <BroadwayDashboard snapshots={snapshots} picks={picks} />
    </main>
  );
}