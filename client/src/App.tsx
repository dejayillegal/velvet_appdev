import { useEffect } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGameStore } from "@/state/useGameStore";

import AgeGate from "@/pages/age-gate";
import ModeSelect from "@/pages/mode-select";
import RoomCreate from "@/pages/room-create";
import RoomJoin from "@/pages/room-join";
import Lobby from "@/pages/lobby";
import GameView from "@/pages/game-view";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAgeVerified = useGameStore((s) => s.isAgeVerified);
  
  if (!isAgeVerified) {
    return <Redirect to="/" />;
  }
  
  return <>{children}</>;
}

function Router() {
  const isAgeVerified = useGameStore((s) => s.isAgeVerified);
  
  return (
    <Switch>
      <Route path="/">
        {isAgeVerified ? <Redirect to="/mode" /> : <AgeGate />}
      </Route>
      
      <Route path="/mode">
        <ProtectedRoute>
          <ModeSelect />
        </ProtectedRoute>
      </Route>
      
      <Route path="/room/create">
        <ProtectedRoute>
          <RoomCreate />
        </ProtectedRoute>
      </Route>
      
      <Route path="/room/join">
        <ProtectedRoute>
          <RoomJoin />
        </ProtectedRoute>
      </Route>
      
      <Route path="/lobby/:id">
        <ProtectedRoute>
          <Lobby />
        </ProtectedRoute>
      </Route>
      
      <Route path="/game/:id">
        <ProtectedRoute>
          <GameView />
        </ProtectedRoute>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
