import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Building, Floor, Room, CampusData, PathNode } from '@/types/campus';
import { getDefaultCampusData } from '@/data/sampleData';
import { supabase } from '@/integrations/supabase/client';

interface CampusContextType {
  data: CampusData;
  loading: boolean;
  selectedBuilding: Building | null;
  selectedFloor: Floor | null;
  selectedRoom: Room | null;
  highlightedRoomId: string | null;
  navigationPath: PathNode[] | null;
  navStart: string | null;
  navEnd: string | null;
  userPosition: { lat: number; lng: number } | null;

  selectBuilding: (building: Building | null) => void;
  selectFloor: (floor: Floor | null) => void;
  selectRoom: (room: Room | null) => void;
  highlightRoom: (roomId: string | null) => void;
  setNavigation: (startRoomId: string | null, endRoomId: string | null) => void;
  clearNavigation: () => void;
  findRoom: (query: string) => { room: Room; building: Building; floor: Floor } | null;
  getAllRooms: () => { room: Room; building: Building; floor: Floor }[];
  refresh: () => Promise<void>;
  setUserPosition: (pos: { lat: number; lng: number } | null) => void;
}

const CampusContext = createContext<CampusContextType | null>(null);

async function fetchCampusFromCloud(): Promise<CampusData | null> {
  const [{ data: bs, error: be }, { data: fs, error: fe }, { data: rs, error: re }, { data: ps, error: pe }] =
    await Promise.all([
      supabase.from('buildings').select('*'),
      supabase.from('floors').select('*'),
      supabase.from('rooms').select('*'),
      supabase.from('path_nodes').select('*'),
    ]);
  if (be || fe || re || pe) {
    console.error('Cloud fetch error', be, fe, re, pe);
    return null;
  }
  if (!bs || bs.length === 0) return null;

  const buildings: Building[] = bs.map((b) => ({
    id: b.id,
    name: b.name,
    shortName: b.short_name,
    department: b.department,
    lat: Number(b.lat),
    lng: Number(b.lng),
    color: b.color,
    floors: (fs ?? [])
      .filter((f) => f.building_id === b.id)
      .sort((a, c) => a.level - c.level)
      .map((f) => ({
        id: f.id,
        level: f.level,
        name: f.name,
        buildingId: f.building_id,
        mapColor: f.map_color ?? undefined,
        rooms: (rs ?? [])
          .filter((r) => r.floor_id === f.id)
          .map((r) => ({
            id: r.id,
            name: r.name,
            type: r.type as Room['type'],
            capacity: r.capacity ?? undefined,
            x: Number(r.x),
            y: Number(r.y),
            floorId: r.floor_id,
            buildingId: r.building_id,
          })),
        pathNodes: (ps ?? [])
          .filter((p) => p.floor_id === f.id)
          .map((p) => ({
            id: p.id,
            x: Number(p.x),
            y: Number(p.y),
            floorId: p.floor_id,
            buildingId: p.building_id,
            connectedTo: p.connected_to ?? [],
            roomId: p.room_id ?? undefined,
          })),
      })),
  }));

  return { campusName: 'Map My Uni', buildings };
}

export function CampusProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CampusData>(() => getDefaultCampusData());
  const [loading, setLoading] = useState(true);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [highlightedRoomId, setHighlightedRoomId] = useState<string | null>(null);
  const [navigationPath, setNavigationPath] = useState<PathNode[] | null>(null);
  const [navStart, setNavStart] = useState<string | null>(null);
  const [navEnd, setNavEnd] = useState<string | null>(null);
  const [userPosition, setUserPosition] = useState<{ lat: number; lng: number } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const cloud = await fetchCampusFromCloud();
    if (cloud) setData(cloud);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    // Realtime: refetch on any change to campus tables
    const channel = supabase
      .channel('campus-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buildings' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'floors' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'path_nodes' }, () => refresh())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [refresh]);

  const selectBuilding = useCallback((building: Building | null) => {
    setSelectedBuilding(building);
    setSelectedFloor(building ? building.floors[0] ?? null : null);
    setSelectedRoom(null);
    setHighlightedRoomId(null);
  }, []);

  const selectFloor = useCallback((floor: Floor | null) => {
    setSelectedFloor(floor);
    setSelectedRoom(null);
  }, []);

  const selectRoom = useCallback((room: Room | null) => {
    setSelectedRoom(room);
    if (room) setHighlightedRoomId(room.id);
  }, []);

  const highlightRoom = useCallback((roomId: string | null) => {
    setHighlightedRoomId(roomId);
    if (roomId) {
      for (const b of data.buildings) {
        for (const f of b.floors) {
          const r = f.rooms.find((rm) => rm.id === roomId);
          if (r) {
            setSelectedBuilding(b);
            setSelectedFloor(f);
            setSelectedRoom(r);
            return;
          }
        }
      }
    }
  }, [data]);

  const getAllRooms = useCallback(() => {
    const results: { room: Room; building: Building; floor: Floor }[] = [];
    data.buildings.forEach((b) =>
      b.floors.forEach((f) => f.rooms.forEach((r) => results.push({ room: r, building: b, floor: f })))
    );
    return results;
  }, [data]);

  const findRoom = useCallback((query: string) => {
    const q = query.toLowerCase();
    for (const b of data.buildings) {
      for (const f of b.floors) {
        for (const r of f.rooms) {
          if (r.id.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)) {
            return { room: r, building: b, floor: f };
          }
        }
      }
    }
    return null;
  }, [data]);

  const findPath = useCallback((startRoomId: string, endRoomId: string): PathNode[] | null => {
    let startNode: PathNode | undefined;
    let endNode: PathNode | undefined;
    let floor: Floor | undefined;
    for (const b of data.buildings) {
      for (const f of b.floors) {
        const sn = f.pathNodes.find((n) => n.roomId === startRoomId);
        const en = f.pathNodes.find((n) => n.roomId === endRoomId);
        if (sn) startNode = sn;
        if (en) endNode = en;
        if (sn && en) floor = f;
      }
    }
    if (!startNode || !endNode || !floor) return null;
    const nodes = floor.pathNodes;
    const dist: Record<string, number> = {};
    const prev: Record<string, string | null> = {};
    const visited = new Set<string>();
    nodes.forEach((n) => { dist[n.id] = Infinity; prev[n.id] = null; });
    dist[startNode.id] = 0;
    while (true) {
      let current: string | null = null;
      let minDist = Infinity;
      for (const n of nodes) {
        if (!visited.has(n.id) && dist[n.id] < minDist) { minDist = dist[n.id]; current = n.id; }
      }
      if (!current || current === endNode.id) break;
      visited.add(current);
      const curNode = nodes.find((n) => n.id === current)!;
      for (const neighborId of curNode.connectedTo) {
        const neighbor = nodes.find((n) => n.id === neighborId);
        if (!neighbor || visited.has(neighborId)) continue;
        const d = Math.hypot(curNode.x - neighbor.x, curNode.y - neighbor.y);
        if (dist[current] + d < dist[neighborId]) {
          dist[neighborId] = dist[current] + d;
          prev[neighborId] = current;
        }
      }
    }
    const path: PathNode[] = [];
    let cur: string | null = endNode.id;
    while (cur) {
      const node = nodes.find((n) => n.id === cur);
      if (node) path.unshift(node);
      cur = prev[cur];
    }
    return path.length > 1 ? path : null;
  }, [data]);

  const setNavigation = useCallback((startRoomId: string | null, endRoomId: string | null) => {
    setNavStart(startRoomId);
    setNavEnd(endRoomId);
    if (startRoomId && endRoomId) setNavigationPath(findPath(startRoomId, endRoomId));
    else setNavigationPath(null);
  }, [findPath]);

  const clearNavigation = useCallback(() => {
    setNavStart(null); setNavEnd(null); setNavigationPath(null);
  }, []);

  return (
    <CampusContext.Provider value={{
      data, loading, selectedBuilding, selectedFloor, selectedRoom,
      highlightedRoomId, navigationPath, navStart, navEnd, userPosition,
      selectBuilding, selectFloor, selectRoom, highlightRoom,
      setNavigation, clearNavigation, findRoom, getAllRooms, refresh, setUserPosition,
    }}>
      {children}
    </CampusContext.Provider>
  );
}

export const useCampus = () => {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
};
