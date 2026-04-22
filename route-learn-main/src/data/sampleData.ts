import { CampusData } from '@/types/campus';

// Helper to generate unique IDs
let _id = 0;
const uid = (prefix: string) => `${prefix}-${++_id}`;

const createSampleData = (): CampusData => {
  // Building A - Main Academic Block
  const bA = uid('bld');
  const fA0 = uid('flr'); const fA1 = uid('flr'); const fA2 = uid('flr');

  // Building B - Science Block
  const bB = uid('bld');
  const fB0 = uid('flr'); const fB1 = uid('flr'); const fB2 = uid('flr');

  // Building C - Engineering Block
  const bC = uid('bld');
  const fC0 = uid('flr'); const fC1 = uid('flr'); const fC2 = uid('flr'); const fC3 = uid('flr');

  // Building D - Library & Admin
  const bD = uid('bld');
  const fD0 = uid('flr'); const fD1 = uid('flr');

  // Building E - Student Center
  const bE = uid('bld');
  const fE0 = uid('flr'); const fE1 = uid('flr');

  return {
    campusName: 'My College Campus',
    buildings: [
      {
        id: bA, name: 'Main Academic Block', shortName: 'A', department: 'Arts & Commerce',
        lat: 28.6145, lng: 77.2085, color: 'hsl(153, 40%, 30%)',
        floors: [
          {
            id: fA0, level: 0, name: 'Ground Floor', buildingId: bA, mapColor: '#e8f5e9',
            rooms: [
              { id: 'A-001', name: 'Reception', type: 'entrance', x: 50, y: 90, floorId: fA0, buildingId: bA },
              { id: 'A-002', name: 'Lecture Hall 1', type: 'classroom', capacity: 120, x: 20, y: 30, floorId: fA0, buildingId: bA },
              { id: 'A-003', name: 'Lecture Hall 2', type: 'classroom', capacity: 100, x: 80, y: 30, floorId: fA0, buildingId: bA },
              { id: 'A-004', name: 'Staff Room', type: 'office', capacity: 15, x: 50, y: 50, floorId: fA0, buildingId: bA },
              { id: 'A-005', name: 'Washroom', type: 'washroom', x: 10, y: 60, floorId: fA0, buildingId: bA },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fA0, buildingId: bA, connectedTo: [], roomId: 'A-001' },
              { id: uid('pn'), x: 50, y: 70, floorId: fA0, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 20, y: 70, floorId: fA0, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 80, y: 70, floorId: fA0, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 20, y: 30, floorId: fA0, buildingId: bA, connectedTo: [], roomId: 'A-002' },
              { id: uid('pn'), x: 80, y: 30, floorId: fA0, buildingId: bA, connectedTo: [], roomId: 'A-003' },
              { id: uid('pn'), x: 50, y: 50, floorId: fA0, buildingId: bA, connectedTo: [], roomId: 'A-004' },
              { id: uid('pn'), x: 10, y: 60, floorId: fA0, buildingId: bA, connectedTo: [], roomId: 'A-005' },
            ],
          },
          {
            id: fA1, level: 1, name: 'First Floor', buildingId: bA, mapColor: '#e3f2fd',
            rooms: [
              { id: 'A-101', name: 'Room A-101', type: 'classroom', capacity: 60, x: 15, y: 25, floorId: fA1, buildingId: bA },
              { id: 'A-102', name: 'Room A-102', type: 'classroom', capacity: 60, x: 40, y: 25, floorId: fA1, buildingId: bA },
              { id: 'A-103', name: 'Room A-103', type: 'classroom', capacity: 40, x: 65, y: 25, floorId: fA1, buildingId: bA },
              { id: 'A-104', name: 'Room A-104', type: 'classroom', capacity: 40, x: 85, y: 25, floorId: fA1, buildingId: bA },
              { id: 'A-105', name: 'Faculty Office', type: 'office', capacity: 8, x: 50, y: 60, floorId: fA1, buildingId: bA },
              { id: 'A-106', name: 'Washroom', type: 'washroom', x: 90, y: 60, floorId: fA1, buildingId: bA },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 85, floorId: fA1, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 45, floorId: fA1, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 15, y: 45, floorId: fA1, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 85, y: 45, floorId: fA1, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 15, y: 25, floorId: fA1, buildingId: bA, connectedTo: [], roomId: 'A-101' },
              { id: uid('pn'), x: 40, y: 25, floorId: fA1, buildingId: bA, connectedTo: [], roomId: 'A-102' },
              { id: uid('pn'), x: 65, y: 25, floorId: fA1, buildingId: bA, connectedTo: [], roomId: 'A-103' },
              { id: uid('pn'), x: 85, y: 25, floorId: fA1, buildingId: bA, connectedTo: [], roomId: 'A-104' },
              { id: uid('pn'), x: 50, y: 60, floorId: fA1, buildingId: bA, connectedTo: [], roomId: 'A-105' },
              { id: uid('pn'), x: 90, y: 60, floorId: fA1, buildingId: bA, connectedTo: [], roomId: 'A-106' },
            ],
          },
          {
            id: fA2, level: 2, name: 'Second Floor', buildingId: bA, mapColor: '#fce4ec',
            rooms: [
              { id: 'A-201', name: 'Room A-201', type: 'classroom', capacity: 50, x: 15, y: 25, floorId: fA2, buildingId: bA },
              { id: 'A-202', name: 'Room A-202', type: 'classroom', capacity: 50, x: 40, y: 25, floorId: fA2, buildingId: bA },
              { id: 'A-203', name: 'Seminar Hall', type: 'auditorium', capacity: 150, x: 65, y: 35, floorId: fA2, buildingId: bA },
              { id: 'A-204', name: 'HOD Office', type: 'office', capacity: 3, x: 85, y: 65, floorId: fA2, buildingId: bA },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 85, floorId: fA2, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 45, floorId: fA2, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 15, y: 45, floorId: fA2, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 85, y: 45, floorId: fA2, buildingId: bA, connectedTo: [] },
              { id: uid('pn'), x: 15, y: 25, floorId: fA2, buildingId: bA, connectedTo: [], roomId: 'A-201' },
              { id: uid('pn'), x: 40, y: 25, floorId: fA2, buildingId: bA, connectedTo: [], roomId: 'A-202' },
              { id: uid('pn'), x: 65, y: 35, floorId: fA2, buildingId: bA, connectedTo: [], roomId: 'A-203' },
              { id: uid('pn'), x: 85, y: 65, floorId: fA2, buildingId: bA, connectedTo: [], roomId: 'A-204' },
            ],
          },
        ],
      },
      {
        id: bB, name: 'Science Block', shortName: 'B', department: 'Department of Sciences',
        lat: 28.6150, lng: 77.2092, color: 'hsl(200, 60%, 40%)',
        floors: [
          {
            id: fB0, level: 0, name: 'Ground Floor', buildingId: bB, mapColor: '#e0f7fa',
            rooms: [
              { id: 'B-001', name: 'Main Entrance', type: 'entrance', x: 50, y: 92, floorId: fB0, buildingId: bB },
              { id: 'B-002', name: 'Physics Lab', type: 'lab', capacity: 40, x: 20, y: 30, floorId: fB0, buildingId: bB },
              { id: 'B-003', name: 'Chemistry Lab', type: 'lab', capacity: 35, x: 80, y: 30, floorId: fB0, buildingId: bB },
              { id: 'B-004', name: 'Washroom', type: 'washroom', x: 10, y: 55, floorId: fB0, buildingId: bB },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 92, floorId: fB0, buildingId: bB, connectedTo: [], roomId: 'B-001' },
              { id: uid('pn'), x: 50, y: 60, floorId: fB0, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 20, y: 60, floorId: fB0, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 80, y: 60, floorId: fB0, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 20, y: 30, floorId: fB0, buildingId: bB, connectedTo: [], roomId: 'B-002' },
              { id: uid('pn'), x: 80, y: 30, floorId: fB0, buildingId: bB, connectedTo: [], roomId: 'B-003' },
              { id: uid('pn'), x: 10, y: 55, floorId: fB0, buildingId: bB, connectedTo: [], roomId: 'B-004' },
            ],
          },
          {
            id: fB1, level: 1, name: 'First Floor', buildingId: bB, mapColor: '#e8eaf6',
            rooms: [
              { id: 'B-101', name: 'Biology Lab', type: 'lab', capacity: 30, x: 25, y: 30, floorId: fB1, buildingId: bB },
              { id: 'B-102', name: 'Maths Room', type: 'classroom', capacity: 50, x: 75, y: 30, floorId: fB1, buildingId: bB },
              { id: 'B-103', name: 'Faculty Cabin', type: 'office', capacity: 6, x: 50, y: 65, floorId: fB1, buildingId: bB },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fB1, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 50, floorId: fB1, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 25, y: 50, floorId: fB1, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 75, y: 50, floorId: fB1, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 25, y: 30, floorId: fB1, buildingId: bB, connectedTo: [], roomId: 'B-101' },
              { id: uid('pn'), x: 75, y: 30, floorId: fB1, buildingId: bB, connectedTo: [], roomId: 'B-102' },
              { id: uid('pn'), x: 50, y: 65, floorId: fB1, buildingId: bB, connectedTo: [], roomId: 'B-103' },
            ],
          },
          {
            id: fB2, level: 2, name: 'Second Floor', buildingId: bB, mapColor: '#fff3e0',
            rooms: [
              { id: 'B-201', name: 'Computer Lab', type: 'lab', capacity: 50, x: 30, y: 30, floorId: fB2, buildingId: bB },
              { id: 'B-202', name: 'Research Lab', type: 'lab', capacity: 15, x: 70, y: 30, floorId: fB2, buildingId: bB },
              { id: 'B-203', name: 'Seminar Room', type: 'classroom', capacity: 25, x: 50, y: 65, floorId: fB2, buildingId: bB },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fB2, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 50, floorId: fB2, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 50, floorId: fB2, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 70, y: 50, floorId: fB2, buildingId: bB, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 30, floorId: fB2, buildingId: bB, connectedTo: [], roomId: 'B-201' },
              { id: uid('pn'), x: 70, y: 30, floorId: fB2, buildingId: bB, connectedTo: [], roomId: 'B-202' },
              { id: uid('pn'), x: 50, y: 65, floorId: fB2, buildingId: bB, connectedTo: [], roomId: 'B-203' },
            ],
          },
        ],
      },
      {
        id: bC, name: 'Engineering Block', shortName: 'C', department: 'Department of Engineering',
        lat: 28.6138, lng: 77.2098, color: 'hsl(30, 60%, 45%)',
        floors: [
          {
            id: fC0, level: 0, name: 'Ground Floor', buildingId: bC, mapColor: '#fff8e1',
            rooms: [
              { id: 'C-001', name: 'Main Gate', type: 'entrance', x: 50, y: 92, floorId: fC0, buildingId: bC },
              { id: 'C-002', name: 'Workshop', type: 'lab', capacity: 60, x: 30, y: 30, floorId: fC0, buildingId: bC },
              { id: 'C-003', name: 'Drawing Hall', type: 'classroom', capacity: 80, x: 70, y: 30, floorId: fC0, buildingId: bC },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 92, floorId: fC0, buildingId: bC, connectedTo: [], roomId: 'C-001' },
              { id: uid('pn'), x: 50, y: 60, floorId: fC0, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 60, floorId: fC0, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 70, y: 60, floorId: fC0, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 30, floorId: fC0, buildingId: bC, connectedTo: [], roomId: 'C-002' },
              { id: uid('pn'), x: 70, y: 30, floorId: fC0, buildingId: bC, connectedTo: [], roomId: 'C-003' },
            ],
          },
          {
            id: fC1, level: 1, name: 'First Floor', buildingId: bC, mapColor: '#f3e5f5',
            rooms: [
              { id: 'C-101', name: 'Electronics Lab', type: 'lab', capacity: 40, x: 25, y: 25, floorId: fC1, buildingId: bC },
              { id: 'C-102', name: 'Tutorial Room 1', type: 'classroom', capacity: 30, x: 50, y: 25, floorId: fC1, buildingId: bC },
              { id: 'C-103', name: 'Tutorial Room 2', type: 'classroom', capacity: 30, x: 75, y: 25, floorId: fC1, buildingId: bC },
              { id: 'C-104', name: 'Washroom', type: 'washroom', x: 90, y: 55, floorId: fC1, buildingId: bC },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fC1, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 45, floorId: fC1, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 25, y: 45, floorId: fC1, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 75, y: 45, floorId: fC1, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 25, y: 25, floorId: fC1, buildingId: bC, connectedTo: [], roomId: 'C-101' },
              { id: uid('pn'), x: 50, y: 25, floorId: fC1, buildingId: bC, connectedTo: [], roomId: 'C-102' },
              { id: uid('pn'), x: 75, y: 25, floorId: fC1, buildingId: bC, connectedTo: [], roomId: 'C-103' },
              { id: uid('pn'), x: 90, y: 55, floorId: fC1, buildingId: bC, connectedTo: [], roomId: 'C-104' },
            ],
          },
          {
            id: fC2, level: 2, name: 'Second Floor', buildingId: bC, mapColor: '#e8eaf6',
            rooms: [
              { id: 'C-201', name: 'Robotics Lab', type: 'lab', capacity: 20, x: 30, y: 30, floorId: fC2, buildingId: bC },
              { id: 'C-202', name: 'Conference Room', type: 'classroom', capacity: 15, x: 70, y: 30, floorId: fC2, buildingId: bC },
              { id: 'C-203', name: 'Project Room', type: 'lab', capacity: 25, x: 50, y: 65, floorId: fC2, buildingId: bC },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fC2, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 50, floorId: fC2, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 50, floorId: fC2, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 70, y: 50, floorId: fC2, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 30, floorId: fC2, buildingId: bC, connectedTo: [], roomId: 'C-201' },
              { id: uid('pn'), x: 70, y: 30, floorId: fC2, buildingId: bC, connectedTo: [], roomId: 'C-202' },
              { id: uid('pn'), x: 50, y: 65, floorId: fC2, buildingId: bC, connectedTo: [], roomId: 'C-203' },
            ],
          },
          {
            id: fC3, level: 3, name: 'Third Floor', buildingId: bC, mapColor: '#efebe9',
            rooms: [
              { id: 'C-301', name: 'Server Room', type: 'utility', capacity: 5, x: 30, y: 35, floorId: fC3, buildingId: bC },
              { id: 'C-302', name: 'Study Hall', type: 'classroom', capacity: 50, x: 70, y: 35, floorId: fC3, buildingId: bC },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fC3, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 50, floorId: fC3, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 50, floorId: fC3, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 70, y: 50, floorId: fC3, buildingId: bC, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 35, floorId: fC3, buildingId: bC, connectedTo: [], roomId: 'C-301' },
              { id: uid('pn'), x: 70, y: 35, floorId: fC3, buildingId: bC, connectedTo: [], roomId: 'C-302' },
            ],
          },
        ],
      },
      {
        id: bD, name: 'Central Library', shortName: 'D', department: 'Library & Administration',
        lat: 28.6142, lng: 77.2078, color: 'hsl(45, 80%, 45%)',
        floors: [
          {
            id: fD0, level: 0, name: 'Ground Floor', buildingId: bD, mapColor: '#fffde7',
            rooms: [
              { id: 'D-001', name: 'Library Entrance', type: 'entrance', x: 50, y: 90, floorId: fD0, buildingId: bD },
              { id: 'D-002', name: 'Reading Hall', type: 'library', capacity: 200, x: 50, y: 35, floorId: fD0, buildingId: bD },
              { id: 'D-003', name: 'Reference Section', type: 'library', capacity: 50, x: 15, y: 50, floorId: fD0, buildingId: bD },
              { id: 'D-004', name: 'Issue Counter', type: 'office', capacity: 5, x: 85, y: 50, floorId: fD0, buildingId: bD },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fD0, buildingId: bD, connectedTo: [], roomId: 'D-001' },
              { id: uid('pn'), x: 50, y: 65, floorId: fD0, buildingId: bD, connectedTo: [] },
              { id: uid('pn'), x: 15, y: 65, floorId: fD0, buildingId: bD, connectedTo: [] },
              { id: uid('pn'), x: 85, y: 65, floorId: fD0, buildingId: bD, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 35, floorId: fD0, buildingId: bD, connectedTo: [], roomId: 'D-002' },
              { id: uid('pn'), x: 15, y: 50, floorId: fD0, buildingId: bD, connectedTo: [], roomId: 'D-003' },
              { id: uid('pn'), x: 85, y: 50, floorId: fD0, buildingId: bD, connectedTo: [], roomId: 'D-004' },
            ],
          },
          {
            id: fD1, level: 1, name: 'First Floor', buildingId: bD, mapColor: '#f1f8e9',
            rooms: [
              { id: 'D-101', name: 'Digital Library', type: 'lab', capacity: 40, x: 35, y: 35, floorId: fD1, buildingId: bD },
              { id: 'D-102', name: 'Study Pods', type: 'library', capacity: 12, x: 65, y: 35, floorId: fD1, buildingId: bD },
              { id: 'D-103', name: 'Admin Office', type: 'office', capacity: 10, x: 50, y: 70, floorId: fD1, buildingId: bD },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fD1, buildingId: bD, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 55, floorId: fD1, buildingId: bD, connectedTo: [] },
              { id: uid('pn'), x: 35, y: 55, floorId: fD1, buildingId: bD, connectedTo: [] },
              { id: uid('pn'), x: 65, y: 55, floorId: fD1, buildingId: bD, connectedTo: [] },
              { id: uid('pn'), x: 35, y: 35, floorId: fD1, buildingId: bD, connectedTo: [], roomId: 'D-101' },
              { id: uid('pn'), x: 65, y: 35, floorId: fD1, buildingId: bD, connectedTo: [], roomId: 'D-102' },
              { id: uid('pn'), x: 50, y: 70, floorId: fD1, buildingId: bD, connectedTo: [], roomId: 'D-103' },
            ],
          },
        ],
      },
      {
        id: bE, name: 'Student Center', shortName: 'E', department: 'Student Activities',
        lat: 28.6133, lng: 77.2082, color: 'hsl(0, 60%, 45%)',
        floors: [
          {
            id: fE0, level: 0, name: 'Ground Floor', buildingId: bE, mapColor: '#fbe9e7',
            rooms: [
              { id: 'E-001', name: 'Main Door', type: 'entrance', x: 50, y: 92, floorId: fE0, buildingId: bE },
              { id: 'E-002', name: 'Cafeteria', type: 'cafeteria', capacity: 100, x: 30, y: 35, floorId: fE0, buildingId: bE },
              { id: 'E-003', name: 'Common Room', type: 'classroom', capacity: 40, x: 70, y: 35, floorId: fE0, buildingId: bE },
              { id: 'E-004', name: 'Washroom', type: 'washroom', x: 90, y: 65, floorId: fE0, buildingId: bE },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 92, floorId: fE0, buildingId: bE, connectedTo: [], roomId: 'E-001' },
              { id: uid('pn'), x: 50, y: 60, floorId: fE0, buildingId: bE, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 60, floorId: fE0, buildingId: bE, connectedTo: [] },
              { id: uid('pn'), x: 70, y: 60, floorId: fE0, buildingId: bE, connectedTo: [] },
              { id: uid('pn'), x: 30, y: 35, floorId: fE0, buildingId: bE, connectedTo: [], roomId: 'E-002' },
              { id: uid('pn'), x: 70, y: 35, floorId: fE0, buildingId: bE, connectedTo: [], roomId: 'E-003' },
              { id: uid('pn'), x: 90, y: 65, floorId: fE0, buildingId: bE, connectedTo: [], roomId: 'E-004' },
            ],
          },
          {
            id: fE1, level: 1, name: 'First Floor', buildingId: bE, mapColor: '#f9fbe7',
            rooms: [
              { id: 'E-101', name: 'Auditorium', type: 'auditorium', capacity: 300, x: 50, y: 40, floorId: fE1, buildingId: bE },
              { id: 'E-102', name: 'Club Room', type: 'classroom', capacity: 20, x: 15, y: 65, floorId: fE1, buildingId: bE },
              { id: 'E-103', name: 'Student Council', type: 'office', capacity: 8, x: 85, y: 65, floorId: fE1, buildingId: bE },
            ],
            pathNodes: [
              { id: uid('pn'), x: 50, y: 90, floorId: fE1, buildingId: bE, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 60, floorId: fE1, buildingId: bE, connectedTo: [] },
              { id: uid('pn'), x: 15, y: 60, floorId: fE1, buildingId: bE, connectedTo: [] },
              { id: uid('pn'), x: 85, y: 60, floorId: fE1, buildingId: bE, connectedTo: [] },
              { id: uid('pn'), x: 50, y: 40, floorId: fE1, buildingId: bE, connectedTo: [], roomId: 'E-101' },
              { id: uid('pn'), x: 15, y: 65, floorId: fE1, buildingId: bE, connectedTo: [], roomId: 'E-102' },
              { id: uid('pn'), x: 85, y: 65, floorId: fE1, buildingId: bE, connectedTo: [], roomId: 'E-103' },
            ],
          },
        ],
      },
    ],
  };
};

// Auto-connect path nodes: connect each node to adjacent nodes in order, plus connect to corridor
const autoConnectNodes = (data: CampusData): CampusData => {
  data.buildings.forEach(building => {
    building.floors.forEach(floor => {
      const nodes = floor.pathNodes;
      if (nodes.length < 2) return;

      // Connect linearly and also connect corridor nodes
      // Strategy: first node is entrance, second is corridor junction
      // Connect entrance to junction
      if (nodes.length >= 2) {
        nodes[0].connectedTo = [nodes[1].id];
        nodes[1].connectedTo = [nodes[0].id];
      }

      // Connect junction to branches
      for (let i = 2; i < nodes.length; i++) {
        // Connect to junction (node[1])
        if (!nodes[1].connectedTo.includes(nodes[i].id)) {
          nodes[1].connectedTo.push(nodes[i].id);
        }
        if (!nodes[i].connectedTo.includes(nodes[1].id)) {
          nodes[i].connectedTo = [...nodes[i].connectedTo, nodes[1].id];
        }
        // Also connect adjacent branch nodes
        if (i >= 3 && Math.abs(nodes[i].y - nodes[i-1].y) < 25) {
          if (!nodes[i].connectedTo.includes(nodes[i-1].id)) {
            nodes[i].connectedTo.push(nodes[i-1].id);
          }
          if (!nodes[i-1].connectedTo.includes(nodes[i].id)) {
            nodes[i-1].connectedTo.push(nodes[i].id);
          }
        }
      }
    });
  });
  return data;
};

export const getDefaultCampusData = (): CampusData => {
  return autoConnectNodes(createSampleData());
};
