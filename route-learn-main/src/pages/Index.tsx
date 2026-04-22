import { useState, useEffect } from 'react';
import { useCampus } from '@/context/CampusContext';
import Sidebar from '@/components/Sidebar';
import FloorMapView from '@/components/FloorMapView';
import CampusMapView from '@/components/CampusMapView';
import GlobalSearch from '@/components/GlobalSearch';
import NavigationPanel from '@/components/NavigationPanel';
import AiAssistant from '@/components/AiAssistant';
import UserMenu from '@/components/UserMenu';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import { Navigation, Settings, Map, Layers, Menu, X, Loader2 } from 'lucide-react';

const Index = () => {
  const { selectedBuilding, loading } = useCampus();
  const { role } = useAuth();
  const [view, setView] = useState<'campus' | 'floor'>('campus');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Auto-switch to floor view when building selected
  const effectiveView = selectedBuilding ? (view === 'campus' ? 'floor' : view) : 'campus';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Navigation className="w-7 h-7 text-primary" />
            </div>
            <div className="absolute inset-0 rounded-2xl border-2 border-primary/30 animate-pulse-ring" />
          </div>
          <div className="text-center">
            <h2 className="font-display font-semibold text-foreground">Map My Uni</h2>
            <p className="text-sm text-muted-foreground mt-1">Loading campus data…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Top Nav */}
      <nav className="flex items-center justify-between px-4 md:px-6 py-3 glass border-b border-border z-20">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
              <Navigation className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-foreground hidden sm:block">Map My Uni</span>
          </div>
        </div>

        <GlobalSearch />

        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex bg-muted rounded-xl p-0.5">
            <button
              onClick={() => setView('campus')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${effectiveView === 'campus' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Map className="w-3 h-3" /> Campus
            </button>
            <button
              onClick={() => setView('floor')}
              disabled={!selectedBuilding}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 disabled:opacity-40 ${effectiveView === 'floor' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Layers className="w-3 h-3" /> Floor
            </button>
          </div>

          {role === 'admin' && (
            <Link to="/admin" className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors" title="Admin Panel">
              <Settings className="w-4 h-4 text-muted-foreground" />
            </Link>
          )}
          <UserMenu />
        </div>
      </nav>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-80 md:w-[340px]' : 'w-0'} border-r border-border bg-card overflow-hidden shrink-0 transition-all duration-300 absolute md:relative z-10 h-full shadow-xl md:shadow-none`}>
          <Sidebar />
        </aside>

        {/* Map area */}
        <main className="flex-1 relative">
          {effectiveView === 'campus' ? (
            <CampusMapView />
          ) : (
            <FloorMapView />
          )}

          {/* Navigation panel */}
          <div className="absolute top-4 right-4 z-10">
            <NavigationPanel />
          </div>
        </main>
      </div>

      <AiAssistant />
    </div>
  );
};

export default Index;
