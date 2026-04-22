export interface Room {
  id: string;
  name: string;
  type: 'classroom' | 'lab' | 'office' | 'washroom' | 'library' | 'cafeteria' | 'auditorium' | 'utility' | 'entrance';
  capacity?: number;
  x: number; // 0-100 percentage position on floor map
  y: number; // 0-100 percentage position on floor map
  floorId: string;
  buildingId: string;
}

export interface PathNode {
  id: string;
  x: number;
  y: number;
  floorId: string;
  buildingId: string;
  connectedTo: string[]; // IDs of connected nodes
  roomId?: string; // optional link to a room
}

export interface Floor {
  id: string;
  level: number;
  name: string;
  buildingId: string;
  rooms: Room[];
  pathNodes: PathNode[];
  mapColor?: string; // background color for the floor map
}

export interface Building {
  id: string;
  name: string;
  shortName: string;
  department: string;
  lat: number;
  lng: number;
  floors: Floor[];
  color: string; // accent color for the building
}

export interface CampusData {
  buildings: Building[];
  campusName: string;
}

export const getRoomTypeLabel = (type: Room['type']) => {
  const labels: Record<Room['type'], string> = {
    classroom: 'Classroom',
    lab: 'Laboratory',
    office: 'Office',
    washroom: 'Washroom',
    library: 'Library',
    cafeteria: 'Cafeteria',
    auditorium: 'Auditorium',
    utility: 'Utility',
    entrance: 'Entrance',
  };
  return labels[type];
};

export const getRoomTypeIcon = (type: Room['type']) => {
  const icons: Record<Room['type'], string> = {
    classroom: '🎓',
    lab: '🔬',
    office: '🏢',
    washroom: '🚻',
    library: '📚',
    cafeteria: '☕',
    auditorium: '🎭',
    utility: '⚙️',
    entrance: '🚪',
  };
  return icons[type];
};

export const getRoomTypeColor = (type: Room['type']) => {
  const colors: Record<Room['type'], string> = {
    classroom: 'hsl(153, 40%, 30%)',
    lab: 'hsl(200, 60%, 40%)',
    office: 'hsl(30, 60%, 45%)',
    washroom: 'hsl(260, 40%, 50%)',
    library: 'hsl(45, 80%, 45%)',
    cafeteria: 'hsl(0, 60%, 45%)',
    auditorium: 'hsl(320, 50%, 45%)',
    utility: 'hsl(0, 0%, 50%)',
    entrance: 'hsl(100, 50%, 40%)',
  };
  return colors[type];
};
