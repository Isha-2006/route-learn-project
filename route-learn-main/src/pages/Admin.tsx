import { useState } from 'react';
import { useCampus } from '@/context/CampusContext';
import { Building, Floor, Room } from '@/types/campus';
import { Plus, Trash2, Edit, Save, X, ChevronLeft, Layers, MapPin, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getRoomTypeIcon } from '@/types/campus';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const AdminPage = () => {
  const { data, refresh, loading } = useCampus();
  const [selectedBldg, setSelectedBldg] = useState<Building | null>(null);
  const [selectedFlr, setSelectedFlr] = useState<Floor | null>(null);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [showAddBuilding, setShowAddBuilding] = useState(false);
  const [showAddFloor, setShowAddFloor] = useState(false);
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [busy, setBusy] = useState(false);

  // Sync local selection from latest data
  const liveBldg = selectedBldg ? data.buildings.find((b) => b.id === selectedBldg.id) || null : null;
  const liveFlr = liveBldg && selectedFlr ? liveBldg.floors.find((f) => f.id === selectedFlr.id) || null : null;

  const [bldgForm, setBldgForm] = useState({ name: '', shortName: '', department: '', lat: '28.614', lng: '77.209' });
  const [floorForm, setFloorForm] = useState({ name: '', level: '0' });
  const [roomForm, setRoomForm] = useState({ id: '', name: '', type: 'classroom' as Room['type'], capacity: '30', x: '50', y: '50' });

  const run = async <T,>(label: string, op: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    try {
      const r = await op();
      await refresh();
      return r;
    } catch (e: any) {
      console.error(e);
      toast.error(`${label}: ${e?.message || 'failed'}`);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const addBuilding = async () => {
    const lat = parseFloat(bldgForm.lat);
    const lng = parseFloat(bldgForm.lng);
    const id = `bld-${Date.now()}`;
    await run('Add building', async () => {
      const { error } = await supabase.from('buildings').insert({
        id, name: bldgForm.name, short_name: bldgForm.shortName, department: bldgForm.department,
        lat: Number.isFinite(lat) ? lat : 28.614,
        lng: Number.isFinite(lng) ? lng : 77.209,
        color: `hsl(${Math.floor(Math.random() * 360)}, 50%, 40%)`,
      });
      if (error) throw error;
      toast.success('Building added');
    });
    setBldgForm({ name: '', shortName: '', department: '', lat: '28.614', lng: '77.209' });
    setShowAddBuilding(false);
  };

  const deleteBuilding = async (id: string) => {
    if (!confirm('Delete this building and all its data?')) return;
    await run('Delete building', async () => {
      // Cascade manually
      await supabase.from('path_nodes').delete().eq('building_id', id);
      await supabase.from('rooms').delete().eq('building_id', id);
      await supabase.from('floors').delete().eq('building_id', id);
      const { error } = await supabase.from('buildings').delete().eq('id', id);
      if (error) throw error;
      toast.success('Building deleted');
    });
    if (selectedBldg?.id === id) { setSelectedBldg(null); setSelectedFlr(null); }
  };

  const addFloor = async () => {
    if (!selectedBldg) return;
    const id = `flr-${Date.now()}`;
    await run('Add floor', async () => {
      const { error } = await supabase.from('floors').insert({
        id, building_id: selectedBldg.id,
        level: parseInt(floorForm.level) || 0,
        name: floorForm.name,
      });
      if (error) throw error;
      toast.success('Floor added');
    });
    setFloorForm({ name: '', level: '0' });
    setShowAddFloor(false);
  };

  const deleteFloor = async (floorId: string) => {
    if (!confirm('Delete this floor and all its rooms?')) return;
    await run('Delete floor', async () => {
      await supabase.from('path_nodes').delete().eq('floor_id', floorId);
      await supabase.from('rooms').delete().eq('floor_id', floorId);
      const { error } = await supabase.from('floors').delete().eq('id', floorId);
      if (error) throw error;
      toast.success('Floor deleted');
    });
    if (selectedFlr?.id === floorId) setSelectedFlr(null);
  };

  const addRoom = async () => {
    if (!selectedBldg || !selectedFlr) return;
    const x = parseFloat(roomForm.x);
    const y = parseFloat(roomForm.y);
    await run('Add room', async () => {
      const { error: re } = await supabase.from('rooms').insert({
        id: roomForm.id, building_id: selectedBldg.id, floor_id: selectedFlr.id,
        name: roomForm.name, type: roomForm.type,
        capacity: parseInt(roomForm.capacity) || null,
        x, y,
      });
      if (re) throw re;
      const { error: pe } = await supabase.from('path_nodes').insert({
        id: `pn-${Date.now()}`, building_id: selectedBldg.id, floor_id: selectedFlr.id,
        x, y, connected_to: [], room_id: roomForm.id,
      });
      if (pe) throw pe;
      toast.success('Room added');
    });
    setRoomForm({ id: '', name: '', type: 'classroom', capacity: '30', x: '50', y: '50' });
    setShowAddRoom(false);
  };

  const deleteRoom = async (roomId: string) => {
    if (!confirm('Delete this room?')) return;
    await run('Delete room', async () => {
      await supabase.from('path_nodes').delete().eq('room_id', roomId);
      const { error } = await supabase.from('rooms').delete().eq('id', roomId);
      if (error) throw error;
      toast.success('Room deleted');
    });
  };

  const updateRoom = async () => {
    if (!editingRoom) return;
    await run('Update room', async () => {
      const { error } = await supabase.from('rooms').update({
        name: editingRoom.name, type: editingRoom.type,
        capacity: editingRoom.capacity ?? null,
        x: editingRoom.x, y: editingRoom.y,
      }).eq('id', editingRoom.id);
      if (error) throw error;
      toast.success('Room updated');
    });
    setEditingRoom(null);
  };

  const inputClass = "w-full py-2 px-3 bg-muted/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-campus-field/30";
  const btnPrimary = "px-4 py-2 bg-campus-field text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50";
  const btnSecondary = "px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm hover:bg-muted/80 transition-colors";

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card/80 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
            <ChevronLeft className="w-4 h-4" /> Back to Map
          </Link>
          <h1 className="font-semibold text-lg text-foreground">Admin Panel</h1>
          {(busy || loading) && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
        </div>
        <div className="text-sm text-muted-foreground">{data.buildings.length} buildings</div>
      </header>

      <div className="flex h-[calc(100vh-64px)]">
        <aside className="w-72 border-r border-border bg-card overflow-y-auto p-4 space-y-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-sm text-foreground">Buildings</h2>
            <button onClick={() => setShowAddBuilding(true)} className="w-7 h-7 bg-campus-field text-primary-foreground rounded-lg flex items-center justify-center hover:opacity-90">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showAddBuilding && (
            <div className="p-3 border border-border rounded-xl space-y-2 bg-muted/30">
              <input placeholder="Building Name" value={bldgForm.name} onChange={e => setBldgForm({ ...bldgForm, name: e.target.value })} className={inputClass} />
              <input placeholder="Short Name (e.g. A)" value={bldgForm.shortName} onChange={e => setBldgForm({ ...bldgForm, shortName: e.target.value })} className={inputClass} />
              <input placeholder="Department" value={bldgForm.department} onChange={e => setBldgForm({ ...bldgForm, department: e.target.value })} className={inputClass} />
              <div className="flex gap-2">
                <input placeholder="Latitude" value={bldgForm.lat} onChange={e => setBldgForm({ ...bldgForm, lat: e.target.value })} className={inputClass} />
                <input placeholder="Longitude" value={bldgForm.lng} onChange={e => setBldgForm({ ...bldgForm, lng: e.target.value })} className={inputClass} />
              </div>
              <div className="flex gap-2">
                <button onClick={addBuilding} disabled={busy} className={btnPrimary}>Add</button>
                <button onClick={() => setShowAddBuilding(false)} className={btnSecondary}>Cancel</button>
              </div>
            </div>
          )}

          {data.buildings.map(b => (
            <div
              key={b.id}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedBldg?.id === b.id ? 'border-campus-field bg-campus-field/5' : 'border-border hover:border-campus-field/30'}`}
              onClick={() => { setSelectedBldg(b); setSelectedFlr(b.floors[0] || null); }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-primary-foreground text-xs font-bold" style={{ background: b.color }}>{b.shortName}</div>
                  <div>
                    <div className="text-sm font-medium">{b.name}</div>
                    <div className="text-xs text-muted-foreground">{b.floors.length} floors</div>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteBuilding(b.id); }} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </aside>

        <main className="flex-1 overflow-y-auto p-6">
          {!liveBldg ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <MapPin className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Select a building to manage floors and rooms</p>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">{liveBldg.name}</h2>
                <p className="text-sm text-muted-foreground">{liveBldg.department}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-foreground flex items-center gap-2"><Layers className="w-4 h-4" /> Floors</h3>
                  <button onClick={() => setShowAddFloor(true)} className="flex items-center gap-1 text-sm text-campus-field hover:opacity-80">
                    <Plus className="w-4 h-4" /> Add Floor
                  </button>
                </div>

                {showAddFloor && (
                  <div className="p-4 border border-border rounded-xl space-y-2 bg-muted/30">
                    <div className="flex gap-2">
                      <input placeholder="Floor Name" value={floorForm.name} onChange={e => setFloorForm({ ...floorForm, name: e.target.value })} className={inputClass} />
                      <input placeholder="Level" type="number" value={floorForm.level} onChange={e => setFloorForm({ ...floorForm, level: e.target.value })} className={`${inputClass} w-24`} />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={addFloor} disabled={busy} className={btnPrimary}>Add Floor</button>
                      <button onClick={() => setShowAddFloor(false)} className={btnSecondary}>Cancel</button>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 flex-wrap">
                  {liveBldg.floors.map(f => (
                    <div key={f.id} className="flex items-center gap-1">
                      <button
                        onClick={() => setSelectedFlr(f)}
                        className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${selectedFlr?.id === f.id ? 'bg-campus-field text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                      >
                        {f.name}
                      </button>
                      <button onClick={() => deleteFloor(f.id)} className="text-muted-foreground hover:text-destructive p-1">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {liveFlr && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">Rooms on {liveFlr.name}</h3>
                    <button onClick={() => setShowAddRoom(true)} className="flex items-center gap-1 text-sm text-campus-field hover:opacity-80">
                      <Plus className="w-4 h-4" /> Add Room
                    </button>
                  </div>

                  {showAddRoom && (
                    <div className="p-4 border border-border rounded-xl space-y-2 bg-muted/30">
                      <div className="grid grid-cols-2 gap-2">
                        <input placeholder="Room ID (e.g. A-201)" value={roomForm.id} onChange={e => setRoomForm({ ...roomForm, id: e.target.value })} className={inputClass} />
                        <input placeholder="Room Name" value={roomForm.name} onChange={e => setRoomForm({ ...roomForm, name: e.target.value })} className={inputClass} />
                        <select value={roomForm.type} onChange={e => setRoomForm({ ...roomForm, type: e.target.value as Room['type'] })} className={inputClass}>
                          {['classroom', 'lab', 'office', 'washroom', 'library', 'cafeteria', 'auditorium', 'utility', 'entrance'].map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                        <input placeholder="Capacity" type="number" value={roomForm.capacity} onChange={e => setRoomForm({ ...roomForm, capacity: e.target.value })} className={inputClass} />
                        <input placeholder="X (0-100)" type="number" value={roomForm.x} onChange={e => setRoomForm({ ...roomForm, x: e.target.value })} className={inputClass} />
                        <input placeholder="Y (0-100)" type="number" value={roomForm.y} onChange={e => setRoomForm({ ...roomForm, y: e.target.value })} className={inputClass} />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={addRoom} disabled={busy} className={btnPrimary}>Add Room</button>
                        <button onClick={() => setShowAddRoom(false)} className={btnSecondary}>Cancel</button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {liveFlr.rooms.map(room => (
                      <div key={room.id} className="p-3 border border-border rounded-xl bg-card">
                        {editingRoom?.id === room.id ? (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <input value={editingRoom.name} onChange={e => setEditingRoom({ ...editingRoom, name: e.target.value })} className={inputClass} />
                              <select value={editingRoom.type} onChange={e => setEditingRoom({ ...editingRoom, type: e.target.value as Room['type'] })} className={inputClass}>
                                {['classroom', 'lab', 'office', 'washroom', 'library', 'cafeteria', 'auditorium', 'utility', 'entrance'].map(t => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </select>
                              <input type="number" value={editingRoom.capacity || ''} onChange={e => setEditingRoom({ ...editingRoom, capacity: parseInt(e.target.value) || undefined })} placeholder="Capacity" className={inputClass} />
                              <div className="flex gap-1">
                                <input type="number" value={editingRoom.x} onChange={e => setEditingRoom({ ...editingRoom, x: parseFloat(e.target.value) })} placeholder="X" className={inputClass} />
                                <input type="number" value={editingRoom.y} onChange={e => setEditingRoom({ ...editingRoom, y: parseFloat(e.target.value) })} placeholder="Y" className={inputClass} />
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={updateRoom} className="flex items-center gap-1 text-sm text-campus-field"><Save className="w-3.5 h-3.5" /> Save</button>
                              <button onClick={() => setEditingRoom(null)} className="flex items-center gap-1 text-sm text-muted-foreground"><X className="w-3.5 h-3.5" /> Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span>{getRoomTypeIcon(room.type)}</span>
                              <div>
                                <span className="text-sm font-medium">{room.id}</span>
                                <span className="text-sm text-muted-foreground ml-2">{room.name}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-muted-foreground mr-2">({room.x}, {room.y})</span>
                              <button onClick={() => setEditingRoom({ ...room })} className="text-muted-foreground hover:text-foreground p-1"><Edit className="w-3.5 h-3.5" /></button>
                              <button onClick={() => deleteRoom(room.id)} className="text-muted-foreground hover:text-destructive p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {liveFlr.rooms.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-6">No rooms yet. Add one above.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
