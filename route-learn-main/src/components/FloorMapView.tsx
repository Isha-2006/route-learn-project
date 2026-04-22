import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCampus } from '@/context/CampusContext';
import { Room, getRoomTypeIcon, getRoomTypeColor, getRoomTypeLabel } from '@/types/campus';
import { MapPin, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

const FloorMapView = () => {
  const { selectedFloor, selectedBuilding, highlightedRoomId, navigationPath, selectRoom } = useCampus();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredRoom, setHoveredRoom] = useState<Room | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  useEffect(() => { setScale(1); setPan({ x: 0, y: 0 }); }, [selectedFloor?.id]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setScale(s => Math.min(3, Math.max(0.5, s - e.deltaY * 0.001)));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 && (e.target as HTMLElement).tagName === 'svg') {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
  }, [isPanning, panStart]);

  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  if (!selectedFloor || !selectedBuilding) {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/30">
        <div className="text-center space-y-3">
          <MapPin className="w-12 h-12 text-muted-foreground/30 mx-auto" />
          <p className="text-muted-foreground text-lg">Select a building to view its floor map</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* Floor info header */}
      <div className="absolute top-4 left-4 z-10 glass border border-border rounded-2xl px-4 py-3 shadow-xl">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{selectedBuilding.name}</div>
        <div className="font-display font-bold text-foreground">{selectedFloor.name}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{selectedFloor.rooms.length} rooms on this floor</div>
      </div>

      {/* Zoom controls */}
      <div className="absolute top-4 right-16 z-10 flex flex-col gap-2">
        <button onClick={() => setScale(s => Math.min(3, s + 0.3))} className="w-10 h-10 glass border border-border rounded-xl flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors shadow-lg">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button onClick={() => setScale(s => Math.max(0.5, s - 0.3))} className="w-10 h-10 glass border border-border rounded-xl flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors shadow-lg">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={() => { setScale(1); setPan({ x: 0, y: 0 }); }} className="w-10 h-10 glass border border-border rounded-xl flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors shadow-lg">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Hovered room tooltip */}
      <AnimatePresence>
        {hoveredRoom && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 glass border border-border rounded-2xl px-5 py-3 shadow-2xl"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{getRoomTypeIcon(hoveredRoom.type)}</span>
              <div>
                <div className="font-semibold text-foreground">{hoveredRoom.id} — {hoveredRoom.name}</div>
                <div className="text-xs text-muted-foreground">{getRoomTypeLabel(hoveredRoom.type)}{hoveredRoom.capacity ? ` · Capacity: ${hoveredRoom.capacity}` : ''}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SVG Floor Map */}
      <div
        ref={containerRef}
        className="flex-1 cursor-grab active:cursor-grabbing"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          style={{ transform: `scale(${scale}) translate(${pan.x / scale}px, ${pan.y / scale}px)` }}
          className="transition-transform duration-100"
        >
          {/* Floor background */}
          <rect x="5" y="5" width="90" height="90" rx="3" fill={selectedFloor.mapColor || '#f5f5f5'} stroke="hsl(0,0%,80%)" strokeWidth="0.3" />

          {/* Grid lines */}
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <line x1={5 + (i + 1) * 9} y1="5" x2={5 + (i + 1) * 9} y2="95" stroke="hsl(0,0%,85%)" strokeWidth="0.1" strokeDasharray="0.5 0.5" />
              <line x1="5" y1={5 + (i + 1) * 9} x2="95" y2={5 + (i + 1) * 9} stroke="hsl(0,0%,85%)" strokeWidth="0.1" strokeDasharray="0.5 0.5" />
            </g>
          ))}

          {/* Corridor lines (path nodes connections) */}
          {selectedFloor.pathNodes.map(node =>
            node.connectedTo.map(toId => {
              const toNode = selectedFloor.pathNodes.find(n => n.id === toId);
              if (!toNode) return null;
              const isOnNavPath = navigationPath?.some((n, i) =>
                i < (navigationPath?.length ?? 0) - 1 &&
                ((n.id === node.id && navigationPath?.[i + 1]?.id === toId) ||
                  (n.id === toId && navigationPath?.[i + 1]?.id === node.id))
              );
              return (
                <line
                  key={`${node.id}-${toId}`}
                  x1={node.x} y1={node.y} x2={toNode.x} y2={toNode.y}
                  stroke={isOnNavPath ? 'hsl(200, 80%, 50%)' : 'hsl(0,0%,75%)'}
                  strokeWidth={isOnNavPath ? 0.8 : 0.2}
                  strokeDasharray={isOnNavPath ? '' : '0.8 0.4'}
                />
              );
            })
          )}

          {/* Navigation path overlay */}
          {navigationPath && navigationPath.length > 1 && (
            <motion.polyline
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, ease: 'easeInOut' }}
              points={navigationPath.map(n => `${n.x},${n.y}`).join(' ')}
              fill="none"
              stroke="hsl(200, 80%, 50%)"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              markerEnd=""
            />
          )}

          {/* Room markers */}
          {selectedFloor.rooms.map(room => {
            const isHighlighted = highlightedRoomId === room.id;
            const isNavPoint = navigationPath?.some(n => n.roomId === room.id);
            const color = getRoomTypeColor(room.type);
            const size = isHighlighted ? 3.5 : 2.5;

            return (
              <g
                key={room.id}
                onClick={() => selectRoom(room)}
                onMouseEnter={() => setHoveredRoom(room)}
                onMouseLeave={() => setHoveredRoom(null)}
                className="cursor-pointer"
              >
                {/* Pulse ring for highlighted */}
                {isHighlighted && (
                  <circle cx={room.x} cy={room.y} r={size + 2} fill="none" stroke={color} strokeWidth="0.3" opacity="0.5">
                    <animate attributeName="r" from={String(size + 1)} to={String(size + 4)} dur="1.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Room circle */}
                <circle
                  cx={room.x} cy={room.y} r={size}
                  fill={isHighlighted ? color : `${color}cc`}
                  stroke={isNavPoint ? 'hsl(200, 80%, 50%)' : 'white'}
                  strokeWidth={isNavPoint ? 0.6 : 0.3}
                />

                {/* Room label */}
                <text
                  x={room.x} y={room.y - size - 1.2}
                  textAnchor="middle"
                  fontSize="2"
                  fontWeight={isHighlighted ? '700' : '500'}
                  fill={isHighlighted ? color : 'hsl(0,0%,30%)'}
                  className="pointer-events-none select-none"
                >
                  {room.id}
                </text>

                {/* Room name (shown for highlighted or on hover) */}
                {isHighlighted && (
                  <text
                    x={room.x} y={room.y + size + 2.5}
                    textAnchor="middle"
                    fontSize="1.6"
                    fill={color}
                    className="pointer-events-none select-none"
                    fontWeight="600"
                  >
                    {room.name}
                  </text>
                )}
              </g>
            );
          })}

          {/* "You Are Here" marker at entrance */}
          {selectedFloor.rooms.filter(r => r.type === 'entrance').map(room => (
            <g key={`yah-${room.id}`}>
              <circle cx={room.x} cy={room.y + 0.5} r="1.5" fill="hsl(200, 80%, 50%)" opacity="0.3">
                <animate attributeName="r" from="1.5" to="4" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
              </circle>
              <text x={room.x} y={room.y + 6} textAnchor="middle" fontSize="1.4" fill="hsl(200, 80%, 40%)" fontWeight="600" className="pointer-events-none select-none">
                📍 You are here
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default FloorMapView;
