import { useState, useMemo } from 'react';
import { useCampus } from '@/context/CampusContext';
import { Navigation, X, ArrowDown, Route, RotateCcw } from 'lucide-react';
import { getRoomTypeIcon } from '@/types/campus';
import { motion, AnimatePresence } from 'framer-motion';

const NavigationPanel = () => {
  const { getAllRooms, setNavigation, clearNavigation, navigationPath, navStart, navEnd, highlightRoom } = useCampus();
  const [isOpen, setIsOpen] = useState(false);
  const [startQuery, setStartQuery] = useState('');
  const [endQuery, setEndQuery] = useState('');
  const [startId, setStartId] = useState<string | null>(null);
  const [endId, setEndId] = useState<string | null>(null);
  const [activeField, setActiveField] = useState<'start' | 'end' | null>(null);

  const allRooms = useMemo(() => getAllRooms(), [getAllRooms]);

  const filteredRooms = useMemo(() => {
    const q = (activeField === 'start' ? startQuery : endQuery).toLowerCase();
    if (!q) return [];
    return allRooms.filter(({ room, building }) =>
      room.id.toLowerCase().includes(q) || room.name.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [startQuery, endQuery, activeField, allRooms]);

  const handleSelect = (roomId: string, label: string) => {
    if (activeField === 'start') {
      setStartId(roomId);
      setStartQuery(label);
    } else {
      setEndId(roomId);
      setEndQuery(label);
    }
    setActiveField(null);
  };

  const handleNavigate = () => {
    if (startId && endId) {
      setNavigation(startId, endId);
      highlightRoom(endId);
    }
  };

  const handleClear = () => {
    setStartId(null);
    setEndId(null);
    setStartQuery('');
    setEndQuery('');
    clearNavigation();
  };

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 glass border border-border rounded-xl flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors shadow-lg group"
        title="Navigate"
      >
        <Route className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
      </button>

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="absolute top-14 right-0 z-30 w-80 glass border border-border rounded-2xl shadow-2xl p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-foreground flex items-center gap-2">
                <Route className="w-4 h-4 text-primary" />
                Route Finder
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 relative">
              {/* Start */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block uppercase tracking-wider">From</label>
                <input
                  type="text"
                  value={startQuery}
                  onChange={(e) => { setStartQuery(e.target.value); setActiveField('start'); }}
                  onFocus={() => setActiveField('start')}
                  placeholder="Starting room..."
                  className="w-full py-2.5 px-3 bg-muted/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition-all"
                />
              </div>

              <div className="flex justify-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <ArrowDown className="w-4 h-4 text-primary" />
                </div>
              </div>

              {/* End */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block uppercase tracking-wider">To</label>
                <input
                  type="text"
                  value={endQuery}
                  onChange={(e) => { setEndQuery(e.target.value); setActiveField('end'); }}
                  onFocus={() => setActiveField('end')}
                  placeholder="Destination room..."
                  className="w-full py-2.5 px-3 bg-muted/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition-all"
                />
              </div>

              {/* Dropdown */}
              {activeField && filteredRooms.length > 0 && (
                <div className="absolute left-0 right-0 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-y-auto z-40" style={{ top: activeField === 'start' ? '60px' : '150px' }}>
                  {filteredRooms.map(({ room, building, floor }) => (
                    <button
                      key={room.id}
                      onClick={() => handleSelect(room.id, `${room.id} — ${room.name}`)}
                      className="w-full text-left px-3 py-2 hover:bg-muted/50 transition-colors text-sm flex items-center gap-2 border-b border-border last:border-0"
                    >
                      <span>{getRoomTypeIcon(room.type)}</span>
                      <div>
                        <div className="font-medium">{room.id}</div>
                        <div className="text-xs text-muted-foreground">{building.name} · {floor.name}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleNavigate}
                  disabled={!startId || !endId}
                  className="flex-1 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  <Route className="w-3.5 h-3.5" />
                  Find Path
                </button>
                <button onClick={handleClear} className="w-10 h-10 bg-muted text-muted-foreground rounded-xl flex items-center justify-center hover:bg-destructive/10 hover:text-destructive transition-colors" title="Clear">
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Result */}
              {navigationPath && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-sm text-foreground flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">✅</div>
                  <span>Path found! <strong>{navigationPath.length} waypoints</strong> — check the floor map.</span>
                </div>
              )}
              {navStart && navEnd && !navigationPath && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 text-sm text-foreground">
                  ⚠️ No path found. Make sure both rooms are on the same floor.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default NavigationPanel;
