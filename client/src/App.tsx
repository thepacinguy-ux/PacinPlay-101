import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { initApp } from "./lib/purchaseCheck";
import { ThemeProvider } from "./contexts/ThemeContext";
import Game from "./pages/Game";
import AIGame from "./pages/AIGame";
import PacinChess from "./pages/PacinChess";
import PacinGameHub from "./pages/PacinGameHub";
import PacinGameMasterV3 from "./pages/PacinGameMasterV3";
import OfflineGame from "./pages/OfflineGame";
import PacinPoly from "./pages/PacinPoly";
import PacinRally from "./pages/PacinRally";
import PacinGrid from "./pages/PacinGrid";
import PacinPerimeter from "./pages/PacinPerimeter";
import PacinPoint from "./pages/PacinPoint";
import KineticOracle from "./pages/KineticOracle";
import MatchingGame from "./pages/MatchingGame";
import PacinRiposte from "./pages/PacinRiposte";
import PacinPong from "./pages/PacinPong";
import PacinLeap from "./pages/PacinLeap";
import PacinGrounds from "./pages/PacinGrounds";
import PacinPoker from "./pages/PacinPoker";
import KineticProgressReport from "./pages/KineticProgressReport";
import PacinPath from "./pages/PacinPath";
import PacinPatch from "./pages/PacinPatch";
import PacinGroundsCaribbean from "./pages/PacinGroundsCaribbean";
import PacinHockey from "./pages/PacinHockey";
import PacinPets from "./pages/PacinPets";
import PacinPuzzle from "./pages/PacinCrypt";
import PacinDrop from "./pages/PacinDrop";
import PacinPummell from "./pages/PacinPummell";
import Pacin3 from "./pages/Pacin3";
import PacinGraph from "./pages/PacinGraph";
import PacinTrio from "./pages/PacinTrio";
import PacinConquest from "./pages/PacinConquest";
import PacinFlow from "./pages/PacinFlow";
import PacinGari from "./pages/PacinGari";
import PacinSolitaire from "./pages/PacinSolitaire";
import PacinGin from "./pages/PacinGin";
import PacinPulse from "./pages/PacinPulse";
import PacinSpades from "./pages/PacinSpades";
import PacinMemo from "./pages/PacinMemo";
import PacinVault from "./pages/PacinVault";
import PacinTrack from "./pages/PacinTrack";
import PacinWave from "./pages/PacinWave";
import PacinPortal from "./pages/PacinPortal";
import PacinCantina from "./pages/PacinCantina";
import PacinLog from "./pages/PacinLog";
import PacinPop from "./pages/PacinPop";
import PacinDoodle from "./pages/PacinDoodle";
import PacinSort from "./pages/PacinSort";
import PacinBounce from "./pages/PacinBounce";
import PacinBreathe from "./pages/PacinBreathe";
import PacinDrum from "./pages/PacinDrum";
import PacinARK from "./pages/PacinARK";
import PacinCar from "./pages/PacinCar";
import PacinScribe from "./pages/PacinScribe";
import PacinAuction from "./pages/PacinAuction";
import PacinDrone from "./pages/PacinDrone";
import PacinTruck from "./pages/PacinTruck";
import PacinRC from "./pages/PacinRC";
import PacinHopper from "./pages/PacinHopper";
import PacinChef from "./pages/PacinChef";
import PacinWords from "./pages/PacinWords";
import PacinShadow from "./pages/PacinShadow";
import PacinChain from "./pages/PacinChain";
import PacinGarden from "./pages/PacinGarden";
import PacinGear from "./pages/PacinGear";
import PacinFIT from "./pages/PacinFIT";
import PacinPeace from "./pages/PacinPeace";
import PacinGy from "./pages/PacinGy";
import PacinPutt from "./pages/PacinPutt";
import PacinSlam from "./pages/PacinSlam";
import PacinFoot from "./pages/PacinFoot";
import PacinPeople from "./pages/PacinPeople";
import PacinDoll from "./pages/PacinDoll";
import PacinRoots from "./pages/PacinRoots";
import PacinSession from "./pages/PacinSession";
import PacinProduction from "./pages/PacinProduction";
import PacinCalm from "./pages/PacinCalm";
import PacinJack from "./pages/PacinJack";
import PacinKing from "./pages/PacinKing";
import PacinKub from "./pages/PacinKub";
import PacinProcessor from "./pages/PacinProcessor";
import PacinTrivia from "./pages/PacinTrivia";
import PacinDojo from "./pages/PacinDojo";
import PacinOrbit from "./pages/PacinOrbit";
import {
  JongDetail as PlayableJongDetail,
  JongSolitaire as PlayableJongSolitaire,
  JongTable as PlayableJongTable,
  JongDesign as PlayableJongDesign,
} from "./pages/PacinJong";
import {
  RootsDetail,
  RootsAddPerson,
  RootsAddStory,
  RootsTree,
  RootsShare,
  OrbitDetail,
  OrbitLevel,
  OrbitLevelSelect,
  OrbitColors,
} from "./pages/PacinModuleScreens";
import AboutUs from "./pages/AboutUs";
import LoadoutPage from "./pages/LoadoutPage";
import GlobalControlDock from "./components/GlobalControlDock";
import { SoundProvider } from "./contexts/SoundContext";
import { HapticsProvider } from "./contexts/HapticsContext";
import OperatorGuide from "./components/OperatorGuide";
import GlobalFloatingNav from "./components/GlobalFloatingNav";
import PacinGuyTicker from "./components/PacinGuyTicker";
import BottomMarquee from "./components/BottomMarquee";
import PacinGameShellV4 from "./pages/PacinGameShellV4";
import PacinStore from "./pages/PacinStore";
import PacinCatalogReview from "./pages/PacinCatalogReview";
import PacinRevampLab from "./pages/PacinRevampLab";
import PWAInstallManager from "./components/PWAInstallManager";

const GUIDE_BY_ROUTE: Record<string, string> = {
  chess: "PacinChess",
  pong: "PacinPong",
  hockey: "PacinHockey",
  fit: "PacinFit",
  peace: "PacinPeace",
  ark: "PacinARK",
  pacinArk: "PacinARK",
  drop: "PacinDrop",
  puzzle: "PacinPuzzle",
  pacin3: "Pacin3",
  pacingraph: "PacinGraph",
  conquest: "PacinConquest",
  pulse: "PacinPulse",
  flow: "PacinFlow",
  breathe: "PacinBreathe",
  solitaire: "PacinSolitaire",
  gin: "PacinGin",
  spades: "PacinSpades",
  trio: "PacinTrio",
  dojo: "PacinDojo",
  track: "PacinTrack",
  portal: "PacinPortal",
  wave: "PacinWave",
  pacinWave: "PacinWave",
  cantina: "PacinCantina",
  log: "PacinLog",
  pop: "PacinPop",
  doodle: "PacinDoodle",
  sort: "PacinSort",
  bounce: "PacinBounce",
  car: "PacinCar",
  scribe: "PacinScribe",
  auction: "PacinAuction",
  drone: "PacinDrone",
  truck: "PacinTruck",
  rc: "PacinRC",
  hopper: "PacinHopper",
  chef: "PacinChef",
  words: "PacinWords",
  shadow: "PacinShadow",
  chain: "PacinChain",
  garden: "PacinGarden",
  gear: "PacinGear",
  pets: "PacinPets",
  patch: "PacinPatch",
  perimeter: "PacinPerimeter",
  path: "PacinPath",
  riposte: "PacinRiposte",
  pummell: "PacinPummell",
  grounds: "PacinLeap",
  leap: "PacinLeap",
  gari: "PacinGari",
  gy: "PacinGy",
  putt: "PacinPutt",
  slam: "PacinSlam",
  foot: "PacinFoot",
  people: "PacinPeople",
  doll: "PacinDoll",
  about: "About Us",
  pacinjack: "PacinJack",
  kub: "PacinKub",
  pacinking: "PacinKing",
  processor: "PacinProcessor",
  roots: "PacinRoots",
  session: "PacinSession",
  production: "PacinProduction",
  trivia: "PacinTrivia",
  jong: "PacinJong",
  orbit: "PacinOrbit",
};

function RootHome() {
  const [mode] = useState(
    () => window.localStorage.getItem("pacingame:shell-mode") || "v4"
  );
  return mode === "v3" ? <PacinGameMasterV3 /> : <PacinGameShellV4 />;
}

function Router() {
  const [location] = useLocation();
  const previousLocation = useRef(location);
  useLayoutEffect(() => {
    const wasModule =
      previousLocation.current !== "/" && previousLocation.current !== "";
    const isMain = location === "/" || location === "";
    if (wasModule && isMain)
      window.sessionStorage.setItem("pacingame:return-to-main", "1");
    previousLocation.current = location;
  }, [location]);
  const routeKey = location.replace(/^\//, "").split("/")[0];
  const guideModule = GUIDE_BY_ROUTE[routeKey];
  // make sure to consider if you need authentication for certain routes
  return (
    <>
      <PacinGuyTicker />
      <GlobalControlDock />
      <PWAInstallManager />
      <GlobalFloatingNav
        onOpenMenu={() =>
          window.dispatchEvent(new CustomEvent("pacingame:open-global-menu"))
        }
      />
      <Switch>
        <Route path={"/"} component={RootHome} />
        <Route path={"/store"} component={PacinStore} />
        <Route path={"/catalog-review"} component={PacinCatalogReview} />
        <Route path={"/revamp-lab"} component={PacinRevampLab} />
        <Route path={"/chess"} component={PacinChess} />
        <Route path={"/g/:code"} component={Game} />
        <Route path={"/ai/:code"} component={AIGame} />
        <Route path={"/offline"} component={OfflineGame} />
        <Route path={"/toronto"} component={PacinPoly} />
        <Route path={"/mymy"} component={PacinRally} />
        <Route path={"/pacingrid"} component={PacinGrid} />
        <Route path={"/pacinperimeter"} component={PacinPerimeter} />
        <Route path={"/pacepoint"} component={PacinPoint} />
        <Route path={"/oracle"} component={KineticOracle} />
        <Route path={"/matching"} component={MatchingGame} />
        <Route path={"/riposte"} component={PacinRiposte} />
        <Route path={"/pong"} component={PacinPong} />
        <Route path={"/grounds"} component={PacinGrounds} />
        <Route path={"/leap"} component={PacinLeap} />
        <Route path={"/arbitrage"} component={PacinGrounds} />
        <Route path={"/presidents"} component={PacinTrio} />
        <Route path={"/poker"} component={PacinPoker} />
        <Route path={"/progress"} component={KineticProgressReport} />
        <Route path={"/path"} component={PacinPath} />
        <Route path={"/patch"} component={PacinPatch} />
        <Route path={"/caribbean"} component={PacinGroundsCaribbean} />
        <Route path={"/hockey"} component={PacinHockey} />
        <Route path={"/pets"} component={PacinPets} />
        <Route path={"/puzzle"} component={PacinPuzzle} />
        <Route path={"/drop"} component={PacinDrop} />
        <Route path={"/pummell"} component={PacinPummell} />
        <Route path={"/pacin3"} component={Pacin3} />
        <Route path={"/pacingraph"} component={PacinGraph} />
        <Route path={"/dojo"} component={PacinDojo} />
        <Route path={"/trio"} component={PacinTrio} />
        <Route path={"/cards"} component={PacinTrio} />
        <Route path={"/conquest"} component={PacinConquest} />
        <Route path={"/flow"} component={PacinFlow} />
        <Route path={"/gari"} component={PacinGari} />
        <Route path={"/solitaire"} component={PacinSolitaire} />
        <Route path={"/gin"} component={PacinGin} />
        <Route path={"/pulse"} component={PacinPulse} />
        <Route path={"/spades"} component={PacinSpades} />
        <Route path={"/memo"} component={PacinMemo} />
        <Route path={"/vault"} component={PacinVault} />
        <Route path={"/track"} component={PacinTrack} />
        <Route path={"/wave"} component={PacinWave} />
        <Route path={"/pacinWave"} component={PacinWave} />
        <Route path={"/portal"} component={PacinPortal} />
        <Route path={"/cantina"} component={PacinCantina} />
        <Route path={"/log"} component={PacinLog} />
        <Route path={"/pop"} component={PacinPop} />
        <Route path={"/doodle"} component={PacinDoodle} />
        <Route path={"/sort"} component={PacinSort} />
        <Route path={"/bounce"} component={PacinBounce} />
        <Route path={"/breathe"} component={PacinBreathe} />
        <Route path={"/drum"} component={PacinDrum} />
        <Route path={"/ark"} component={PacinARK} />
        <Route path={"/pacinArk"} component={PacinARK} />
        <Route path={"/car"} component={PacinCar} />
        <Route path={"/scribe"} component={PacinScribe} />
        <Route path={"/auction"} component={PacinAuction} />
        <Route path={"/drone"} component={PacinDrone} />
        <Route path={"/truck"} component={PacinTruck} />
        <Route path={"/rc"} component={PacinRC} />
        <Route path={"/hopper"} component={PacinHopper} />
        <Route path={"/chef"} component={PacinChef} />
        <Route path={"/words"} component={PacinWords} />
        <Route path={"/shadow"} component={PacinShadow} />
        <Route path={"/chain"} component={PacinChain} />
        <Route path={"/garden"} component={PacinGarden} />
        <Route path={"/gear"} component={PacinGear} />
        <Route path={"/fit"} component={PacinFIT} />
        <Route path={"/peace"} component={PacinPeace} />
        <Route path={"/gy"} component={PacinGy} />
        <Route path={"/putt"} component={PacinPutt} />
        <Route path={"/slam"} component={PacinSlam} />
        <Route path={"/foot"} component={PacinFoot} />
        <Route path={"/people"} component={PacinPeople} />
        <Route path={"/doll"} component={PacinDoll} />
        <Route path={"/pacinjack"} component={PacinJack} />
        <Route path={"/kub"} component={PacinKub} />
        <Route path={"/pacinking"} component={PacinKing} />
        <Route path={"/processor"} component={PacinProcessor} />
        <Route path={"/trivia"} component={PacinTrivia} />
        <Route path={"/roots"} component={PacinRoots} />
        <Route path={"/session"} component={PacinSession} />
        <Route path={"/production"} component={PacinProduction} />
        <Route path={"/calm"} component={PacinCalm} />
        <Route path={"/jong"} component={PlayableJongDetail} />
        <Route path={"/orbit"} component={PacinOrbit} />
        <Route path={"/family/roots"} component={RootsDetail} />
        <Route path={"/family/roots/add-person"} component={RootsAddPerson} />
        <Route path={"/family/roots/add-story"} component={RootsAddStory} />
        <Route path={"/family/roots/share"} component={RootsShare} />
        <Route path={"/family/roots/tree"} component={RootsTree} />
        <Route path={"/party/jong"} component={PlayableJongDetail} />
        <Route
          path={"/party/jong/solitaire"}
          component={PlayableJongSolitaire}
        />
        <Route path={"/party/jong/table"} component={PlayableJongTable} />
        <Route path={"/party/jong/design"} component={PlayableJongDesign} />
        <Route path={"/arcade/orbit"} component={OrbitDetail} />
        <Route path={"/arcade/orbit/level"} component={OrbitLevel} />
        <Route
          path={"/arcade/orbit/level-select"}
          component={OrbitLevelSelect}
        />
        <Route path={"/arcade/orbit/colors"} component={OrbitColors} />
        <Route path={"/pacinDollWireframe"} component={PacinDoll} />
        <Route path={"/about"} component={AboutUs} />
        <Route path={"/loadout"} component={LoadoutPage} />
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
      {guideModule && <OperatorGuide moduleId={guideModule} />}
      <BottomMarquee />
    </>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  useEffect(() => {
    initApp();
    const splash = document.getElementById("pacin-splash");
    if (splash) {
      splash.classList.add("is-ready");
      window.setTimeout(() => splash.remove(), 220);
    }
  }, []);
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <SoundProvider>
          <HapticsProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </HapticsProvider>
        </SoundProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
