import HuntTracker from "@/components/HuntTracker";
import SettingsButton from "@/components/SettingsButton";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">✨ Shiny Tracker</h1>
          <p className="text-zinc-500">Count encounters, track odds, and log your shinies.</p>
        </div>
        <SettingsButton />
      </header>
      <HuntTracker />
    </main>
  );
}
