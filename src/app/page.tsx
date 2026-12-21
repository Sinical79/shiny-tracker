import CatchCalculator from "@/components/CatchCalculator";
import HomeTabs from "@/components/HomeTabs";
import HuntTracker from "@/components/HuntTracker";
import SettingsButton from "@/components/SettingsButton";
import StatsButton from "@/components/StatsButton";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">✨ Shiny Tracker</h1>
          <p className="text-zinc-500">Count encounters, track odds, and log your shinies.</p>
        </div>
        <div className="flex items-center gap-1">
          <StatsButton />
          <SettingsButton />
        </div>
      </header>
      <HomeTabs hunts={<HuntTracker />} catchCalculator={<CatchCalculator />} />
    </main>
  );
}
