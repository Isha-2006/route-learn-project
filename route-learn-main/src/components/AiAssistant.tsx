import { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Loader2, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCampus } from '@/context/CampusContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Msg { role: 'user' | 'assistant'; content: string; }

const AiAssistant = () => {
  const { getAllRooms, highlightRoom } = useCampus();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'assistant', content: "Hi! Ask me things like \"nearest washroom\" or \"where is the library?\"" },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, open]);

  const ask = async () => {
    const q = input.trim();
    if (!q || busy) return;
    setMsgs((m) => [...m, { role: 'user', content: q }]);
    setInput('');
    setBusy(true);
    try {
      const rooms = getAllRooms().map(({ room, building, floor }) => ({
        id: room.id, name: room.name, type: room.type,
        buildingName: building.name, buildingId: building.id,
        floorName: floor.name, floorId: floor.id,
      }));
      const { data, error } = await supabase.functions.invoke('campus-assistant', {
        body: { query: q, rooms },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const reply = data?.reply || "I couldn't process that.";
      setMsgs((m) => [...m, { role: 'assistant', content: reply }]);

      if (data?.action === 'find_room' && data?.room_id) {
        highlightRoom(data.room_id);
        toast.success(`Showing ${data.room_id} on the map`);
      }
    } catch (e: any) {
      const msg = e?.message || 'AI request failed';
      setMsgs((m) => [...m, { role: 'assistant', content: `⚠️ ${msg}` }]);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-30 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-xl shadow-primary/25 flex items-center justify-center hover:scale-105 hover:shadow-2xl hover:shadow-primary/30 transition-all"
        title="AI Assistant"
      >
        {open ? <X className="w-5 h-5" /> : <Sparkles className="w-6 h-6" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-5 z-40 w-[92vw] max-w-sm h-[60vh] bg-card border border-border rounded-2xl shadow-2xl shadow-primary/5 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gradient-to-r from-primary/5 to-secondary/5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <span className="font-display font-bold text-sm block leading-tight">Campus AI</span>
                  <span className="text-[10px] text-muted-foreground">Ask about rooms & routes</span>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-primary to-primary/90 text-white rounded-br-sm shadow-sm'
                      : 'bg-muted text-foreground rounded-bl-sm'
                  }`}>{m.content}</div>
                </div>
              ))}
              {busy && (
                <div className="flex justify-start">
                  <div className="bg-muted px-3 py-2 rounded-2xl rounded-bl-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-border flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && ask()}
                placeholder="Ask about a room or facility…"
                className="flex-1 px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition-all"
                disabled={busy}
              />
              <button
                onClick={ask}
                disabled={busy || !input.trim()}
                className="w-10 h-10 rounded-xl bg-gradient-to-r from-primary to-secondary text-white flex items-center justify-center disabled:opacity-40 hover:shadow-lg hover:shadow-primary/20 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AiAssistant;
