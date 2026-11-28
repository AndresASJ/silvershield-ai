import { GuidanceForm } from "./guidance-form";
import { Logo } from "./logo";
import { ScreenColors } from "./screen-colors";

export default function Home() {
  return (
    <main className="shell flex flex-col gap-8">
      <header className="top">
        <Logo />
      </header>
      <div className="flex flex-col gap-3">
        <h1>Got a message that feels off?</h1>
        <p>Take a second look before you do anything. We&apos;ll tell you what it is and what to do next.</p>
      </div>
      <GuidanceForm />
      <ScreenColors />
    </main>
  );
}
