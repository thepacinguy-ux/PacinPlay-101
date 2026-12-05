import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { initApp } from "./lib/purchaseCheck";
import { ThemeProvider } from "./contexts/ThemeContext";
import TouchIsolation from "./pages/TouchIsolation";
const Game = lazy(() => import("./pages/Game"));
const AIGame = lazy(() => import("./pages/AIGame"));
const PacinChess = lazy(() => import("./pages/PacinChess"));
import PacinPlayHub from "./pages/PacinPlayHub";
import PacinPlayMasterV3 from "./pages/PacinPlayMasterV3";
const OfflineGame = lazy(() => import("./pages/OfflineGame"));
const PacinPoly = lazy(() => import("./pages/PacinPoly"));
const PacinRally = lazy(() => import("./pages/PacinRally"));
const PacinGrid = lazy(() => import("./pages/PacinGrid"));
const PacinPerimeter = lazy(() => import("./pages/PacinPerimeter"));
const PacinPoint = lazy(() => import("./pages/PacinPoint"));
const KineticOracle = lazy(() => import("./pages/KineticOracle"));
const MatchingGame = lazy(() => import("./pages/MatchingGame"));
const PacinRiposte = lazy(() => import("./pages/PacinRiposte"));
const PacinPong = lazy(() => import("./pages/PacinPong"));
const PacinLeap = lazy(() => import("./pages/PacinLeap"));
const PacinGrounds = lazy(() => import("./pages/PacinGrounds"));
const PacinPoker = lazy(() => import("./pages/PacinPoker"));
const KineticProgressReport = lazy(() => import("./pages/KineticProgressReport"));
const PacinPath = lazy(() => import("./pages/PacinPath"));
const PacinPatch = lazy(() => import("./pages/PacinPatch"));
const PacinGroundsCaribbean = lazy(() => import("./pages/PacinGroundsCaribbean"));
const PacinHockey = lazy(() => import("./pages/PacinHockey"));
const PacinPets = lazy(() => import("./pages/PacinPets"));
const PacinPuzzle = lazy(() => import("./pages/PacinCrypt"));
const PacinDrop = lazy(() => import("./pages/PacinDrop"));
const PacinPummell = lazy(() => import("./pages/PacinPummell"));
const Pacin3 = lazy(() => import("./pages/Pacin3"));
const PacinGraph = lazy(() => import("./pages/PacinGraph"));
const PacinTrio = lazy(() => import("./pages/PacinTrio"));
const PacinConquest = lazy(() => import("./pages/PacinConquest"));
const PacinFlow = lazy(() => import("./pages/PacinFlow"));
const PacinGari = lazy(() => import("./pages/PacinGari"));
const PacinSolitaire = lazy(() => import("./pages/PacinSolitaire"));
const PacinGin = lazy(() => import("./pages/PacinGin"));
const PacinPulse = lazy(() => import("./pages/PacinPulse"));
const PacinSpades = lazy(() => import("./pages/PacinSpades"));
const PacinMemo = lazy(() => import("./pages/PacinMemo"));
const PacinVault = lazy(() => import("./pages/PacinVault"));
const PacinTrack = lazy(() => import("./pages/PacinTrack"));
const PacinWave = lazy(() => import("./pages/PacinWave"));
const PacinPortal = lazy(() => import("./pages/PacinPortal"));
const PacinCantina = lazy(() => import("./pages/PacinCantina"));
const PacinLog = lazy(() => import("./pages/PacinLog"));
const PacinPop = lazy(() => import("./pages/PacinPop"));
const PacinDoodle = lazy(() => import("./pages/PacinDoodle"));
const PacinSort = lazy(() => import("./pages/PacinSort"));
const PacinBounce = lazy(() => import("./pages/PacinBounce"));
const PacinBreathe = lazy(() => import("./pages/PacinBreathe"));
const PacinDrum = lazy(() => import("./pages/PacinDrum"));
const PacinARK = lazy(() => import("./pages/PacinARK"));
const PacinCar = lazy(() => import("./pages/PacinCar"));
const PacinScribe = lazy(() => import("./pages/PacinScribe"));
const PacinTune = lazy(() => import("./pages/PacinTune"));
const StylusPointerReset = lazy(() => import("./pages/StylusPointerReset"));
const PacinAuction = lazy(() => import("./pages/PacinAuction"));
const PacinDrone = lazy(() => import("./pages/PacinDrone"));
const PacinTruck = lazy(() => import("./pages/PacinTruck"));
const PacinRC = lazy(() => import("./pages/PacinRC"));
const PacinHopper = lazy(() => import("./pages/PacinHopper"));
const PacinChef = lazy(() => import("./pages/PacinChef"));
const PacinWords = lazy(() => import("./pages/PacinWords"));
const PacinShadow = lazy(() => import("./pages/PacinShadow"));
const PacinChain = lazy(() => import("./pages/PacinChain"));
const PacinGarden = lazy(() => import("./pages/PacinGarden"));
const PacinGear = lazy(() => import("./pages/PacinGear"));
const PacinFIT = lazy(() => import("./pages/PacinFIT"));
const PacinPeace = lazy(() => import("./pages/PacinPeace"));
const PacinGy = lazy(() => import("./pages/PacinGy"));
const PacinPutt = lazy(() => import("./pages/PacinPutt"));
const PacinSlam = lazy(() => import("./pages/PacinSlam"));
const PacinFoot = lazy(() => import("./pages/PacinFoot"));
const PacinPeople = lazy(() => import("./pages/PacinPeople"));
const PacinDoll = lazy(() => import("./pages/PacinDoll"));
const PacinRoots = lazy(() => import("./pages/PacinRoots"));
const PacinSession = lazy(() => import("./pages/PacinSession"));
const PacinProduction = lazy(() => import("./pages/PacinProduction"));
const PacinCalm = lazy(() => import("./pages/PacinCalm"));
const PacinJack = lazy(() => import("./pages/PacinJack"));
const PacinKing = lazy(() => import("./pages/PacinKing"));
const PacinKub = lazy(() => import("./pages/PacinKub"));
const PacinProcessor = lazy(() => import("./pages/PacinProcessor"));
const PacinTrivia = lazy(() => import("./pages/PacinTrivia"));
const PacinDojo = lazy(() => import("./pages/PacinDojo"));
const PacinOrbit = lazy(() => import("./pages/PacinOrbit"));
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
const AboutUs = lazy(() => import("./pages/AboutUs"));
const LoadoutPage = lazy(() => import("./pages/LoadoutPage"));
import GlobalControlDock from "./components/GlobalControlDock";
import OperatorToolbar from "./components/OperatorToolbar";
import { SoundProvider } from "./contexts/SoundContext";
import { HapticsProvider } from "./contexts/HapticsContext";
import OperatorGuide from "./components/OperatorGuide";
import PacinGuyTicker from "./components/PacinGuyTicker";
import BottomMarquee from "./components/BottomMarquee";
import PacinPlayShellV4 from "./pages/PacinPlayShellV4";
const PacinStore = lazy(() => import("./pages/PacinStore"));
const PacinCatalogReview = lazy(() => import("./pages/PacinCatalogReview"));
const PacinRevampLab = lazy(() => import("./pages/PacinRevampLab"));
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
  tune: "PacinTune",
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
    () => window.localStorage.getItem("pacinplay:shell-mode") || "v4"
  );
  return mode === "v3" ? <PacinPlayMasterV3 /> : <PacinPlayShellV4 />;
}

function Router() {
  const [location] = useLocation();
  if (location === "/touch-isolation") return <TouchIsolation />;
  const previousLocation = useRef(location);
  useLayoutEffect(() => {
    const wasModule =
      previousLocation.current !== "/" && previousLocation.current !== "";
    const isMain = location === "/" || location === "";
    if (wasModule && isMain)
      window.sessionStorage.setItem("pacinplay:return-to-main", "1");
    previousLocation.current = location;
  }, [location]);
  const routeKey = location.replace(/^\//, "").split("/")[0];
  const guideModule = GUIDE_BY_ROUTE[routeKey];
  // make sure to consider if you need authentication for certain routes
  return (
    <>
      <PacinGuyTicker />
      <OperatorToolbar />
      <GlobalControlDock />
      <PWAInstallManager />
      <Suspense fallback={<div className="route-loading" role="status">Opening module…</div>}>
        <Switch>
        <Route path={"/"} component={RootHome} />
        <Route path={"/dashboard"} component={RootHome} />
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
        <Route path={"/tune"} component={PacinTune} />
        <Route path={"/stylus-reset"} component={StylusPointerReset} />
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
      </Suspense>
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
    const splash = document.getElementById("pacin-splash");
    try {
      initApp();
    } catch (error) {
      // Storage/cache initialization must never strand the native WebView on
      // the HTML splash. The app shell can still open in its default state.
      console.error("PacinPlay startup initialization failed:", error);
    } finally {
      if (splash) {
        splash.classList.add("is-ready");
        window.setTimeout(() => splash.remove(), 220);
      }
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
