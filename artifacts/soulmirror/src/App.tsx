import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import CosmicBackground from "@/components/CosmicBackground";
import AmbientSoundWidget, { AmbientWidgetProvider } from "@/components/AmbientSoundWidget";
import NowPlayingBar from "@/components/music/NowPlayingBar";
import NavSidebar from "@/components/nav/NavSidebar";
import SettingsMenu from "@/components/SettingsMenu";
import { ThemeProvider } from "@/lib/theme";
import { LanguageProvider } from "@/lib/i18n";
import { MusicPlayerProvider, useAmbientMusic } from "@/lib/musicPlayer";
import { MAIN_MENU_CATEGORY } from "@/lib/musicLibrary";
import HomePage from "@/pages/home";
import LibraryPage from "@/pages/library";
import ChatPage from "@/pages/chat";
import JournalPage from "@/pages/journal";
import ProfilePage from "@/pages/profile";
import OraclePage from "@/pages/oracle";
import BreathPage from "@/pages/breath";
import SynchronicityPage from "@/pages/synchronicity";
import ShadowBestiaryPage from "@/pages/shadow-bestiary";
import InnerChildPage from "@/pages/inner-child";
import GriefGardenPage from "@/pages/grief-garden";
import RitualBuilderPage from "@/pages/ritual-builder";
import CosmicCalendarPage from "@/pages/cosmic-calendar";
import WisdomLibraryPage from "@/pages/wisdom-library";
import AstrologyHubPage from "@/pages/astrology-hub";
import MantraGeneratorPage from "@/pages/mantra-generator";
import NumeroscopePage from "@/pages/numeroscope";
import SoundBathPage from "@/pages/sound-bath";
import RelationshipMirrorPage from "@/pages/relationship-mirror";
import GratitudeAlchemyPage from "@/pages/gratitude-alchemy";
import DreamAnalyzerPage from "@/pages/dream-analyzer";
import ArchetypeQuizPage from "@/pages/archetype-quiz";
import SoulContractPage from "@/pages/soul-contract";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/library" component={LibraryPage} />
      <Route path="/astrology" component={AstrologyHubPage} />
      <Route path="/chat/:guideId" component={ChatPage} />
      <Route path="/journal" component={JournalPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/oracle" component={OraclePage} />
      <Route path="/breath" component={BreathPage} />
      <Route path="/synchronicity" component={SynchronicityPage} />
      <Route path="/shadow-bestiary" component={ShadowBestiaryPage} />
      <Route path="/inner-child" component={InnerChildPage} />
      <Route path="/grief-garden" component={GriefGardenPage} />
      <Route path="/ritual-builder" component={RitualBuilderPage} />
      <Route path="/cosmic-calendar" component={CosmicCalendarPage} />
      <Route path="/wisdom-library" component={WisdomLibraryPage} />
      <Route path="/mantra-generator" component={MantraGeneratorPage} />
      <Route path="/numeroscope" component={NumeroscopePage} />
      <Route path="/sound-bath" component={SoundBathPage} />
      <Route path="/relationship-mirror" component={RelationshipMirrorPage} />
      <Route path="/gratitude-alchemy" component={GratitudeAlchemyPage} />
      <Route path="/dream-analyzer" component={DreamAnalyzerPage} />
      <Route path="/archetype-quiz" component={ArchetypeQuizPage} />
      <Route path="/soul-contract" component={SoulContractPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

/**
 * Starts ambient music immediately on app load (respects browser autoplay policy —
 * the music player retries on first user interaction if the browser blocks it).
 */
function AutoplayManager() {
  useAmbientMusic(MAIN_MENU_CATEGORY);
  return null;
}

/**
 * Global chrome: nav sidebar (left) + settings sidebar (right).
 * Rendered outside page components so they're always available and never
 * trapped inside a stacking context from a page's backdrop-filter.
 */
function GlobalChrome() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <>
      <NavSidebar onOpenSettings={() => setSettingsOpen(true)} />
      <SettingsMenu
        externalOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <QueryClientProvider client={queryClient}>
          <MusicPlayerProvider>
            <AmbientWidgetProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                {/* Animated background canvas — always behind everything */}
                <CosmicBackground />

                {/* Global nav + settings — rendered at root so no stacking context traps them */}
                <GlobalChrome />

                {/* Page content */}
                <div className="relative min-h-screen" style={{ zIndex: 1 }}>
                  <AutoplayManager />
                  <Router />
                </div>

                {/* Persistent global widgets */}
                <Toaster />
                <AmbientSoundWidget />
                <NowPlayingBar />
              </WouterRouter>
            </AmbientWidgetProvider>
          </MusicPlayerProvider>
        </QueryClientProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
