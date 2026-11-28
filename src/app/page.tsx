import { ScreenColors } from "./screen-colors";
import { SecondLook } from "./second-look";

export default function Home() {
  return (
    <main className="shell">
      <SecondLook />
      <ScreenColors />
    </main>
  );
}
