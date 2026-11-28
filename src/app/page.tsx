import { GuidanceForm } from "./guidance-form";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-semibold">Second Look</h1>
        <p>Got a message that feels off? Take a second look before you do anything. We&apos;ll tell you what it is and what to do next.</p>
      </header>
      <GuidanceForm />
    </main>
  );
}
