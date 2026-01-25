import React, { useState, useEffect } from 'react';
import { getAllEmployees, createEmployee, updateEmployee, deleteEmployee } from '../../services/employeeService';
import { useToast } from '../../context/ToastContext';
import { transformStaffData, toCreatePayload, toUpdatePayload } from '../../domain/staffMapper';

const StaffView = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newStaff, setNewStaff] = useState({
    fullName: '',
    email: '',
    role: '',
    status: 'active',
    password: '',
  });
  const [editStaff, setEditStaff] = useState({
    id: null,
    fullName: '',
    email: '',
    role: '',
    status: 'active',
    password: '',
  });
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllEmployees();
      setStaff(transformStaffData(data));
    } catch (err) {
      console.error('Error fetching staff:', err);
      setError('Nem sikerült betölteni a dolgozókat');
    } finally {
      setLoading(false);
    }
  };

  const refreshStaff = async () => {
    try {
      const data = await getAllEmployees();
      setStaff(transformStaffData(data));
    } catch (err) {
      console.error('Error refreshing staff:', err);
    }
  };

  const roleConfig = {
    waiter: {
      label: 'Pincér',
      bgColor: 'bg-pink-600/20',
      textColor: 'text-pink-500',
    },
    chef: {
      label: 'Szakács',
      bgColor: 'bg-green-600/20',
      textColor: 'text-green-500',
    },
    admin: {
      label: 'Admin',
      bgColor: 'bg-purple-600/20',
      textColor: 'text-purple-500',
    },
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await createEmployee(toCreatePayload(newStaff));
      setShowAddModal(false);
      setNewStaff({ fullName: '', email: '', role: '', status: 'active', password: '' });
      addToast({ message: 'Dolgozó hozzáadva.', type: 'success' });
      await refreshStaff();
    } catch (err) {
      console.error('Error adding staff:', err);
      addToast({ message: 'Nem sikerült hozzáadni a dolgozót.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditStaff = (member) => {
    setEditStaff({
      id: member.id,
      fullName: member.name,
      email: member.email,
      role: member.role,
      status: member.status || 'active',
      password: '',
    });
    setShowEditModal(true);
  };

  const handleUpdateStaff = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      // A backend response tartalmazza a tényleges DB értéket
      const result = await updateEmployee(editStaff.id, toUpdatePayload(editStaff));

      // UI frissítés a backend response alapján
      const updatedStatus = result.is_active === false || result.is_active === 0 ? 'inactive' : 'active';
      setStaff(prev => prev.map(member =>
        member.id === editStaff.id
          ? {
              ...member,
              name: result.full_name || editStaff.fullName,
              email: result.email || editStaff.email,
              role: result.role || editStaff.role,
              status: updatedStatus,
            }
          : member
      ));

      setShowEditModal(false);
      setEditStaff({ id: null, fullName: '', email: '', role: '', status: 'active', password: '' });
      addToast({ message: 'Dolgozó frissítve.', type: 'success' });
    } catch (err) {
      console.error('Error updating staff:', err);
      addToast({ message: 'Nem sikerült frissíteni a dolgozót.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStaff = async (id) => {
    if (!window.confirm('Biztosan törölni szeretnéd ezt a dolgozót?')) return;

    try {
      await deleteEmployee(id);
      addToast({ message: 'Dolgozó törölve.', type: 'success' });
      await refreshStaff();
    } catch (err) {
      console.error('Error deleting staff:', err);
      addToast({ message: 'Nem sikerült törölni a dolgozót.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-400">Dolgozók betöltése...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-900/20 border border-red-800 rounded-xl p-6 text-center">
          <svg className="w-12 h-12 text-red-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchStaff}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            Újrapróbálás
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white mb-1">Személyzet lista</h2>
          <p className="text-sm text-zinc-500">Kezeld a csapat tagjait</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-white text-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          Új tag felvétele
        </button>
      </div>

      {/* Staff Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-zinc-400 text-sm border-b border-zinc-800">
              <th className="px-6 py-4 font-medium">Név</th>
              <th className="px-6 py-4 font-medium">Szerepkör</th>
              <th className="px-6 py-4 font-medium">E-mail</th>
              <th className="px-6 py-4 font-medium">Státusz</th>
              <th className="px-6 py-4 font-medium">Műveletek</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => {
              const config = roleConfig[member.role] || { label: member.role || 'N/A', bgColor: 'bg-zinc-600/20', textColor: 'text-zinc-400' };
              return (
                <tr key={member.id} className="border-b border-zinc-800/50 last:border-0">
                  <td className="px-6 py-4 text-white font-medium">{member.name}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor}`}>
                      {config.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-300">{member.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                      member.status === 'active'
                        ? 'bg-green-600/20 text-green-500'
                        : 'bg-zinc-700 text-zinc-400'
                    }`}>
                      {member.status === 'active' ? 'Aktív' : 'Inaktív'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditStaff(member)}
                        className="p-2 text-zinc-400 hover:text-purple-500 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteStaff(member.id)}
                        className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-6 border-b border-zinc-800">
              <h3 className="text-lg font-semibold text-white">Új munkatárs hozzáadása</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Teljes név</label>
                <input
                  type="text"
                  value={newStaff.fullName}
                  onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })}
                  placeholder="Szabo Eva"
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">E-mail</label>
                <input
                  type="email"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  placeholder="eva@platera.hu"
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Szerepkör</label>
                <select
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="" disabled>Válassz szerepkört</option>
                  <option value="waiter">Pincér</option>
                  <option value="chef">Szakács</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Státusz</label>
                <select
                  value={newStaff.status}
                  onChange={(e) => setNewStaff({ ...newStaff, status: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="active">Aktív</option>
                  <option value="inactive">Inaktív</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Jelszó</label>
                <input
                  type="password"
                  value={newStaff.password}
                  onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                  placeholder="Jelszó megadása"
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Hozzáadás...' : 'Hozzáadás'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-6 border-b border-zinc-800">
              <h3 className="text-lg font-semibold text-white">Dolgozó szerkesztése</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleUpdateStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Teljes név</label>
                <input
                  type="text"
                  value={editStaff.fullName}
                  onChange={(e) => setEditStaff({ ...editStaff, fullName: e.target.value })}
                  placeholder="Szabo Eva"
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">E-mail</label>
                <input
                  type="email"
                  value={editStaff.email}
                  onChange={(e) => setEditStaff({ ...editStaff, email: e.target.value })}
                  placeholder="eva@platera.hu"
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Szerepkör</label>
                <select
                  value={editStaff.role}
                  onChange={(e) => setEditStaff({ ...editStaff, role: e.target.value })}
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="" disabled>Válassz szerepkört</option>
                  <option value="waiter">Pincér</option>
                  <option value="chef">Szakács</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Státusz</label>
                <select
                  value={editStaff.status}
                  onChange={(e) => setEditStaff({ ...editStaff, status: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="active">Aktív</option>
                  <option value="inactive">Inaktív</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Új jelszó (opcionális)</label>
                <input
                  type="password"
                  value={editStaff.password}
                  onChange={(e) => setEditStaff({ ...editStaff, password: e.target.value })}
                  placeholder="Hagyd üresen, ha nem változtatod"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Frissítés...' : 'Frissítés'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffView;
