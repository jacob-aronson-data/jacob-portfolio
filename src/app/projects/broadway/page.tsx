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
    <main className="w-full max-w-none px-4 py-5 sm:px-6 lg:px-8">
      <BroadwayDashboard
        snapshots={snapshots}
        picks={picks}
        header={
          <div className="space-y-1">
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Projects · Broadway Analytics
            </p>
            <h1 className="text-2xl font-black tracking-tight text-neutral-900 sm:text-3xl">
              Broadway Grosses &amp; Capacity Dashboard
            </h1>
            <p className="max-w-md text-xs text-neutral-600 sm:text-sm">
              Weekly box office performance, attendance, capacity utilization, and
              editorial picks.
            </p>
          </div>
        }
      />
    </main>
  );
}