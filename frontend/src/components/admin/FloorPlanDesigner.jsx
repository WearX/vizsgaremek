import React, { useEffect, useRef, useState } from 'react';
import { getAllTables, updateTablePosition, createTable, deleteTable } from '../../services/tableService';
import { useToast } from '../../context/ToastContext';
import { useSocket } from '../../hooks/useSocket';
import { snapToGrid, snapSize, buildNewElement, buildTablePatch } from '../../domain/floorPlan';

const FloorPlanDesigner = () => {
  const { addToast } = useToast();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizingId, setResizingId] = useState(null);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [gridSize, setGridSize] = useState(20);
  const canvasRef = useRef(null);
  const draggingIdRef = useRef(null);
  draggingIdRef.current = draggingId;

  // Silent reload for WebSocket events (no loading spinner flash)
  const silentReloadTables = async () => {
    try {
      const data = await getAllTables();
      setTables(data || []);
    } catch (err) {
      console.error('Error reloading tables:', err);
    }
  };

  // Real-time sync: reload tables from server when another client changes them
  // Skip reload while the user is actively dragging to avoid position jumps
  useSocket({
    'tables:updated': () => {
      if (!draggingIdRef.current) {
        silentReloadTables();
      }
    },
  });

  useEffect(() => {
    loadTables();
  }, []);

  useEffect(() => {
    if (!draggingId) return undefined;

    const handleMouseMove = (event) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const rawX = event.clientX - rect.left - dragOffset.x;
      const rawY = event.clientY - rect.top - dragOffset.y;

      const snappedX = snapToGrid(rawX, gridSize);
      const snappedY = snapToGrid(rawY, gridSize);

      setTables((prev) =>
        prev.map((table) =>
          table.id === draggingId
            ? { ...table, x_pos: snappedX, y_pos: snappedY }
            : table
        )
      );
    };

    const handleMouseUp = () => {
      // Use functional form to read the latest tables state (avoids stale closure)
      setTables((currentTables) => {
        const table = currentTables.find((item) => item.id === draggingId);
        if (table) {
          persistTableUpdate(table.id, table);
        }
        return currentTables;
      });
      setDraggingId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingId, dragOffset, gridSize, tables]);

  // Egérrel méretezés (resize handle)
  useEffect(() => {
    if (!resizingId) return undefined;

    const handleMouseMove = (event) => {
      const dx = event.clientX - resizeStart.x;
      const dy = event.clientY - resizeStart.y;
      const newW = snapSize(resizeStart.w + dx, gridSize);
      const newH = snapSize(resizeStart.h + dy, gridSize);

      setTables((prev) =>
        prev.map((table) =>
          table.id === resizingId ? { ...table, width: newW, height: newH } : table
        )
      );
    };

    const handleMouseUp = () => {
      setTables((currentTables) => {
        const table = currentTables.find((item) => item.id === resizingId);
        if (table) {
          persistTableUpdate(table.id, table);
        }
        return currentTables;
      });
      setResizingId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingId, resizeStart, gridSize]);

  const handleResizeStart = (event, table) => {
    event.preventDefault();
    event.stopPropagation();
    setResizingId(table.id);
    setSelectedId(table.id);
    setResizeStart({
      x: event.clientX,
      y: event.clientY,
      w: table.width || 80,
      h: table.height || 80,
    });
  };

  const loadTables = async () => {
    try {
      setLoading(true);
      const data = await getAllTables();
      setTables(data || []);
    } catch (err) {
      console.error('Error loading tables:', err);
      addToast({ message: 'Nem sikerült betölteni az alaprajz elemeit.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const persistTableUpdate = async (id, table) => {
    try {
      await updateTablePosition(id, buildTablePatch(table));
    } catch (err) {
      console.error('Failed to save table update:', err);
      addToast({ message: 'Nem sikerült menteni a pozíciót.', type: 'error' });
    }
  };

  const handlePointerDown = (event, table) => {
    event.preventDefault();
    setSelectedId(table.id);
    const rect = event.currentTarget.getBoundingClientRect();
    setDragOffset({ x: event.clientX - rect.left, y: event.clientY - rect.top });
    setDraggingId(table.id);
  };

  const handleLocalUpdate = (id, updates) => {
    setTables((prev) =>
      prev.map((table) => (table.id === id ? { ...table, ...updates } : table))
    );

    const updatedTable = tables.find((table) => table.id === id);
    if (updatedTable) {
      persistTableUpdate(id, { ...updatedTable, ...updates });
    }
  };

  const addElement = async (type) => {
    try {
      const newTable = await createTable(buildNewElement(type, tables));
      setTables((prev) => [...prev, newTable]);
      setSelectedId(newTable.id);
      addToast({ message: 'Új elem létrehozva.', type: 'success' });
    } catch (err) {
      console.error('Error adding element:', err);
      addToast({ message: 'Hiba az elem hozzáadásakor.', type: 'error' });
    }
  };

  const removeElement = async (id) => {
    try {
      await deleteTable(id);
      setTables((prev) => prev.filter((table) => table.id !== id));
      setSelectedId(null);
      addToast({ message: 'Elem törölve.', type: 'success' });
    } catch (err) {
      console.error('Error removing element:', err);
      addToast({ message: 'Nem sikerült törölni az elemet.', type: 'error' });
    }
  };

  const selectedTable = tables.find((table) => table.id === selectedId);

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-white p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Alaprajz szerkesztése</h2>
          <p className="text-zinc-400 text-sm">Húzd az elemeket, méretezd a sarkoknál, minden mentés azonnal frissül a pincér nézetben.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => addElement('table')} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm transition-colors">
            + Asztal
          </button>
          <button onClick={() => addElement('wall')} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-colors">
            + Fal
          </button>
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-[600px]">
        <div
          ref={canvasRef}
          className="relative flex-1 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
          style={{
            backgroundImage: `radial-gradient(circle, #333 1px, transparent 1px)`,
            backgroundSize: `${gridSize}px ${gridSize}px`
          }}
        >
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : (
            tables.map((table) => (
              <div
                key={table.id}
                onMouseDown={(event) => handlePointerDown(event, table)}
                onClick={() => setSelectedId(table.id)}
                className={`absolute select-none flex items-center justify-center transition-shadow ${
                  table.type === 'wall'
                    ? 'bg-zinc-700'
                    : 'bg-purple-600/25 border-2 border-purple-500 rounded-xl'
                } ${selectedId === table.id ? 'ring-2 ring-purple-400 shadow-lg z-10' : 'z-0'}`}
                style={{
                  left: table.x_pos || 0,
                  top: table.y_pos || 0,
                  width: table.width || 80,
                  height: table.height || 80,
                  cursor: draggingId === table.id ? 'grabbing' : 'grab'
                }}
              >
                {table.type === 'table' && (
                  <div className="flex flex-col items-center pointer-events-none">
                    <span className="text-sm font-bold text-white">{table.table_number}</span>
                    <span className="text-[10px] text-purple-300">{table.capacity} fő</span>
                  </div>
                )}
                {table.type === 'wall' && (
                  <span className="text-[10px] uppercase tracking-widest text-zinc-300">Fal</span>
                )}
                {/* Resize handle - jobb alsó sarok */}
                {selectedId === table.id && (
                  <div
                    onMouseDown={(event) => handleResizeStart(event, table)}
                    className="absolute bottom-0 right-0 w-3 h-3 bg-purple-400 cursor-se-resize rounded-tl-sm"
                    style={{ zIndex: 20 }}
                  />
                )}
              </div>
            ))
          )}
        </div>

        <div className="w-72 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <h3 className="font-bold mb-4 border-b border-zinc-800 pb-2">Tulajdonságok</h3>
          {selectedTable ? (
            <div className="space-y-4">
              <div className="text-xs uppercase tracking-widest text-zinc-500">
                {selectedTable.type === 'wall' ? 'Fal' : 'Asztal'} ID: {selectedTable.id}
              </div>
              {selectedTable.type === 'table' && (
                <>
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">Asztalszám</label>
                    <input
                      type="number"
                      value={selectedTable.table_number || ''}
                      onChange={(event) => handleLocalUpdate(selectedTable.id, { table_number: Number(event.target.value) || 0 })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">Kapacitás (fő)</label>
                    <input
                      type="number"
                      value={selectedTable.capacity || ''}
                      onChange={(event) => handleLocalUpdate(selectedTable.id, { capacity: Number(event.target.value) || 0 })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                    />
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">Szélesség</label>
                  <input
                    type="number"
                    min="20"
                    value={selectedTable.width || 0}
                    onChange={(event) => handleLocalUpdate(selectedTable.id, { width: Number(event.target.value) || 0 })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">Magasság</label>
                  <input
                    type="number"
                    min="20"
                    value={selectedTable.height || 0}
                    onChange={(event) => handleLocalUpdate(selectedTable.id, { height: Number(event.target.value) || 0 })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">X pozíció</label>
                  <input
                    type="number"
                    value={selectedTable.x_pos || 0}
                    onChange={(event) => handleLocalUpdate(selectedTable.id, { x_pos: Number(event.target.value) || 0 })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">Y pozíció</label>
                  <input
                    type="number"
                    value={selectedTable.y_pos || 0}
                    onChange={(event) => handleLocalUpdate(selectedTable.id, { y_pos: Number(event.target.value) || 0 })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-800">
                <button
                  onClick={() => removeElement(selectedTable.id)}
                  className="w-full py-2 bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-900/50 rounded-lg text-sm transition-colors"
                >
                  Elem törlése
                </button>
              </div>
              <p className="text-[10px] text-zinc-500 italic">Tipp: húzd a rácson, és a pozíció azonnal mentésre kerül.</p>
            </div>
          ) : (
            <p className="text-sm text-zinc-500 italic text-center py-8">Válassz ki egy elemet a szerkesztéshez</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FloorPlanDesigner;
