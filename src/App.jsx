import { useState } from "react";
import Header from "./components/Header";
import Kiosk from "./components/Kiosk";
import Staff from "./components/Staff";
import Board from "./components/Board";
import Reports from "./components/Reports";
import Footer from "./components/Footer";
import { useQueue } from "./hooks/useQueue";
import { useTheme } from "./hooks/useTheme";
import { useFullscreen } from "./hooks/useFullscreen";

export default function App() {
  const [view, setView] = useState("kiosk");
  const [state, actions] = useQueue();
  const [dark, toggleTheme] = useTheme();
  const [fullscreen, enterFullscreen, exitFullscreen] = useFullscreen();

  // Fullscreen display mode: just the board, no header / nav / footer.
  if (fullscreen) {
    return (
      <Board
        state={state}
        fullscreen
        onExitFullscreen={exitFullscreen}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        view={view}
        onView={setView}
        dark={dark}
        onToggleTheme={toggleTheme}
      />
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-6 pt-8 pb-16">
        {view === "kiosk" && <Kiosk state={state} actions={actions} />}
        {view === "staff" && <Staff state={state} actions={actions} />}
        {view === "board" && (
          <Board state={state} onEnterFullscreen={enterFullscreen} />
        )}
        {view === "reports" && <Reports state={state} />}
      </main>
      <Footer />
    </div>
  );
}
