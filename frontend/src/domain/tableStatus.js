// Üzleti logika: asztal státusz címke + szín mapping.

export const TABLE_STATUS_CONFIG = {
  available: {
    label: 'Szabad',
    bgColor: 'bg-green-600/20',
    borderColor: 'border-green-600',
    textColor: 'text-green-400',
  },
  occupied: {
    label: 'Foglalt',
    bgColor: 'bg-red-600/20',
    borderColor: 'border-red-600',
    textColor: 'text-red-400',
  },
  reserved: {
    label: 'Foglalva',
    bgColor: 'bg-yellow-600/20',
    borderColor: 'border-yellow-600',
    textColor: 'text-yellow-400',
  },
  out_of_service: {
    label: 'Nem elérhető',
    bgColor: 'bg-zinc-700',
    borderColor: 'border-zinc-600',
    textColor: 'text-zinc-500',
  },
};

/**
 * Ismeretlen státusz esetén az 'available' configot adja vissza.
 */
export const getTableStatusConfig = (status) => {
  return TABLE_STATUS_CONFIG[status] || TABLE_STATUS_CONFIG.available;
};
