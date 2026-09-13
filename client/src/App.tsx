import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Game from "./pages/Game";
import AIGame from "./pages/AIGame";
import Home from "./pages/Home";
import PacinGameHub from "./pages/PacinGameHub";
import OfflineGame from "./pages/OfflineGame";
import TorontoGame from "./pages/TorontoGame";
import MyMyGame from "./pages/MyMyGame";
import PacinGrid from "./pages/PacinGrid";
import PacinPerimeter from "./pages/PacinPerimeter";
import PacePoint from "./pages/PacePoint";
import KineticOracle from "./pages/KineticOracle";
import MatchingGame from "./pages/MatchingGame";
import PacinRiposte from "./pages/PacinRiposte";
import PacinPong from "./pages/PacinPong";
import PacinGrounds from "./pages/PacinGrounds";
import KineticArbitrage from "./pages/KineticArbitrage";
import PacinPresidents from "./pages/PacinPresidents";
import PacinPoker from "./pages/PacinPoker";
import KineticProgressReport from "./pages/KineticProgressReport";
import PacinPath from "./pages/PacinPath";
import PacinPatch from "./pages/PacinPatch";
import PacinGroundsCaribbean from "./pages/PacinGroundsCaribbean";
import PacinHockey from "./pages/PacinHockey";
import PacinPets from "./pages/PacinPets";
import PacinPuzzle from "./pages/PacinPuzzle";
import PacinDrop from "./pages/PacinDrop";
import Pacin3 from "./pages/Pacin3";
import PacinGraph from "./pages/PacinGraph";
import PacinCards from "./pages/PacinCards";
import PacinConquest from "./pages/PacinConquest";
import ThemeDock from "./components/ThemeDock";
import SoundDock from "./components/SoundDock";
import { SoundProvider } from "./contexts/SoundContext";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={PacinGameHub} />
      <Route path={"/chess"} component={Home} />
      <Route path={"/g/:code"} component={Game} />
      <Route path={"/ai/:code"} component={AIGame} />
      <Route path={"/offline"} component={OfflineGame} />
      <Route path={"/toronto"} component={TorontoGame} />
      <Route path={"/mymy"} component={MyMyGame} />
      <Route path={"/pacingrid"} component={PacinGrid} />
      <Route path={"/pacinperimeter"} component={PacinPerimeter} />
      <Route path={"/pacepoint"} component={PacePoint} />
      <Route path={"/oracle"} component={KineticOracle} />
      <Route path={"/matching"} component={MatchingGame} />
      <Route path={"/riposte"} component={PacinRiposte} />
      <Route path={"/pong"} component={PacinPong} />
      <Route path={"/grounds"} component={PacinGrounds} />
      <Route path={"/leap"} component={PacinGrounds} />
      <Route path={"/arbitrage"} component={KineticArbitrage} />
      <Route path={"/presidents"} component={PacinPresidents} />
      <Route path={"/poker"} component={PacinPoker} />
      <Route path={"/progress"} component={KineticProgressReport} />
      <Route path={"/path"} component={PacinPath} />
      <Route path={"/patch"} component={PacinPatch} />
      <Route path={"/caribbean"} component={PacinGroundsCaribbean} />
      <Route path={"/hockey"} component={PacinHockey} />
      <Route path={"/pets"} component={PacinPets} />
      <Route path={"/puzzle"} component={PacinPuzzle} />
      <Route path={"/drop"} component={PacinDrop} />
      <Route path={"/pacin3"} component={Pacin3} />
      <Route path={"/pacingraph"} component={PacinGraph} />
      <Route path={"/cards"} component={PacinCards} />
      <Route path={"/conquest"} component={PacinConquest} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        switchable
      >
        <SoundProvider>
          <TooltipProvider>
            <Toaster />
            <ThemeDock />
            <SoundDock />
            <Router />
          </TooltipProvider>
        </SoundProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
