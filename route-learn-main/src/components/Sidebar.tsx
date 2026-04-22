import { useCampus } from '@/context/CampusContext';
import { Building, getRoomTypeIcon, getRoomTypeColor } from '@/types/campus';
import { MapPin, ChevronRight, ChevronLeft, Layers, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = () => {
  const {
    data, selectedBuilding, selectedFloor, selectedRoom,
    highlightedRoomId, selectBuilding, selectFloor, selectRoom, highlightRoom,
  } = useCampus();

  // Building list view
  if (!selectedBuilding) {
    return (
      <div className="flex flex-col h-full">
        <div className="p-5 border-b border-border bg-gradient-to-r from-primary/5 to-secondary/5">
          <h2 className="font-display font-bold text-lg text-foreground">{data.campusName}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{data.buildings.length} buildings on campus</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {data.buildings.map((b) => (
            <button
              key={b.id}
              onClick={() => selectBuilding(b)}
              className="w-full text-left p-4 rounded-2xl border border-border hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all group bg-gradient-to-r from-card to-card hover:from-primary/[0.03] hover:to-secondary/[0.03]"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shadow-lg" style={{ background: `linear-gradient(135deg, ${b.color}, ${b.color}dd)` }}>
                  {b.shortName}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground truncate">{b.name}</div>
                  <div className="text-xs text-muted-foreground">{b.department} · {b.floors.length} floors</div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Building detail view
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
        <button
          onClick={() => selectBuilding(null)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-2"
        >
          <ChevronLeft className="w-4 h-4" />
          All Buildings
        </button>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shadow-lg" style={{ background: `linear-gradient(135deg, ${selectedBuilding.color}, ${selectedBuilding.color}dd)` }}>
            {selectedBuilding.shortName}
          </div>
          <div>
            <h2 className="font-display font-bold text-foreground">{selectedBuilding.name}</h2>
            <p className="text-xs text-muted-foreground">{selectedBuilding.department}</p>
          </div>
        </div>
      </div>

      {/* Floor tabs */}
      <div className="flex gap-1.5 p-3 overflow-x-auto border-b border-border bg-muted/30">
        {selectedBuilding.floors.map((floor) => (
          <button
            key={floor.id}
            onClick={() => selectFloor(floor)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              selectedFloor?.id === floor.id
                ? 'text-white shadow-lg shadow-primary/20'
                : 'bg-card text-muted-foreground hover:text-foreground hover:bg-card/80 border border-border'
            }`}
            style={selectedFloor?.id === floor.id ? { background: `linear-gradient(135deg, ${selectedBuilding.color}, hsl(var(--primary)))` } : {}}
          >
            <Layers className="w-3 h-3" />
            {floor.name}
          </button>
        ))}
      </div>

      {/* Room list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        <div className="px-1 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {selectedFloor?.rooms.length || 0} Rooms
        </div>
        <AnimatePresence mode="wait">
          {selectedFloor?.rooms.map((room, i) => {
            const isHighlighted = highlightedRoomId === room.id;
            return (
              <motion.button
                key={room.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => { selectRoom(room); highlightRoom(room.id); }}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  isHighlighted
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/20 shadow-sm'
                    : 'border-border hover:border-primary/20 hover:bg-primary/[0.02]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{getRoomTypeIcon(room.type)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-foreground">{room.id}</div>
                    <div className="text-xs text-muted-foreground truncate">{room.name}</div>
                  </div>
                  {room.capacity && (
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <Users className="w-2.5 h-2.5" />{room.capacity}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Sidebar;
