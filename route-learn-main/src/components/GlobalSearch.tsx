import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X, Clock } from 'lucide-react';
import { useCampus } from '@/context/CampusContext';
import { getRoomTypeIcon } from '@/types/campus';

const RECENT_KEY = 'mmu-recent-searches';

const loadRecent = (): string[] => {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch { return []; }
};

// Tiny Levenshtein for typo tolerance
const dist = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  return dp[a.length][b.length];
};

const GlobalSearch = () => {
  const { getAllRooms, highlightRoom } = useCampus();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>(loadRecent);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const allRooms = useMemo(() => getAllRooms(), [getAllRooms]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const scored = allRooms.map((entry) => {
      const { room, building } = entry;
      const fields = [room.id, room.name, building.name].map((s) => s.toLowerCase());
      let score = 0;
      for (const f of fields) {
        if (f.includes(q)) score = Math.max(score, 100 - (f.indexOf(q)));
        else {
          // typo: check word distance
          const words = f.split(/\s+/);
          for (const w of words) {
            const d = dist(q, w);
            if (d <= 2) score = Math.max(score, 50 - d * 10);
          }
        }
      }
      return { entry, score };
    }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 10);
    return scored.map((s) => s.entry);
  }, [query, allRooms]);

  const recordRecent = (label: string) => {
    const next = [label, ...recent.filter((r) => r !== label)].slice(0, 6);
    setRecent(next);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };

  const select = (roomId: string, label: string) => {
    highlightRoom(roomId);
    recordRecent(label);
    setQuery('');
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative w-full max-w-sm">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder='Search rooms (e.g. "A-203", "library")'
          className="w-full py-2.5 pl-9 pr-9 bg-muted/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition-all"
        />
        {query && (
          <button onClick={() => { setQuery(''); setOpen(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && !query && recent.length > 0 && (
        <div className="absolute top-full mt-2 w-full glass border border-border rounded-xl shadow-xl overflow-hidden z-50">
          <div className="px-3 py-2 text-xs text-muted-foreground flex items-center gap-1.5 border-b border-border">
            <Clock className="w-3 h-3" /> Recent
          </div>
          {recent.map((r) => (
            <button
              key={r}
              onClick={() => { setQuery(r); setOpen(true); }}
              className="w-full text-left px-4 py-2 hover:bg-muted/50 transition-colors text-sm flex items-center gap-2"
            >
              <Clock className="w-3 h-3 text-muted-foreground" /> {r}
            </button>
          ))}
        </div>
      )}

      {open && results.length > 0 && (
        <div className="absolute top-full mt-2 w-full glass border border-border rounded-xl shadow-xl overflow-hidden z-50 max-h-80 overflow-y-auto">
          {results.map(({ room, building, floor }) => (
            <button
              key={room.id}
              onClick={() => select(room.id, `${room.id} — ${room.name}`)}
              className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center gap-3 border-b border-border last:border-0"
            >
              <span className="text-base">{getRoomTypeIcon(room.type)}</span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-foreground">{room.id} — {room.name}</div>
                <div className="text-xs text-muted-foreground truncate">{building.name} · {floor.name}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {open && query && results.length === 0 && (
        <div className="absolute top-full mt-2 w-full glass border border-border rounded-xl shadow-xl p-4 text-center text-sm text-muted-foreground z-50">
          No rooms found for "{query}". Try the AI assistant ✨
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
