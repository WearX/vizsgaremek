// Üzleti logika: backend <-> frontend dolgozó mapping.

/**
 * Backend dolgozó sort a frontenden használt formába alakít.
 */
export const mapBackendEmployeeToFrontend = (employee) => ({
  id: employee.id || employee.employee_id,
  name: employee.full_name || employee.name || 'N/A',
  role: employee.role || 'waiter',
  email: employee.email || 'N/A',
  status: employee.is_active === false || employee.is_active === 0 ? 'inactive' : 'active',
});

/**
 * Dolgozó lista transzformálása.
 */
export const transformStaffData = (data) => {
  if (!Array.isArray(data)) return [];
  return data.map(mapBackendEmployeeToFrontend);
};

/**
 * Új dolgozó frontend form -> backend payload.
 */
export const toCreatePayload = (form) => ({
  full_name: form.fullName,
  email: form.email,
  role: form.role,
  is_active: form.status === 'active',
  password: form.password,
});

/**
 * Dolgozó módosítása - jelszó csak akkor menjen, ha meg van adva.
 */
export const toUpdatePayload = (form) => {
  const payload = {
    full_name: form.fullName,
    email: form.email,
    role: form.role,
    is_active: form.status === 'active',
  };
  if (form.password && form.password.length > 0) {
    payload.password = form.password;
  }
  return payload;
};
