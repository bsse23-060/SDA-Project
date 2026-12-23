// Network failures and authorization failures are errors, never successful local mutations.
export function createServices(http, storage, baseUrl) {
  const key = 'healthcare.session.authToken';
  const token = () => storage.getItem(key);
  const logout = () => storage.removeItem(key);
  const errorMessage = error => error?.response?.status === 401 || error?.response?.status === 403
    ? 'Authentication failed or expired. Sign in again.' : 'Request failed. Check service availability and try again.';
  const authService = {
    async login(email, password) {
      logout();
      try {
        const response = await http.post(`${baseUrl}/auth/login`, { email, password });
        const value = response.data?.token;
        if (typeof value !== 'string' || !value.trim()) return { success: false, error: 'Server returned no authentication token.' };
        storage.setItem(key, value);
        return { success: true, token: value, error: null };
      } catch (error) { return { success: false, error: errorMessage(error) }; }
    },
    async validateToken(value) {
      if (!value) return { valid: false, error: 'No token' };
      try { await http.get(`${baseUrl}/auth/validate`, { headers: { Authorization: `Bearer ${value}` } }); return { valid: true, error: null }; }
      catch (error) { if (token() === value) logout(); return { valid: false, error: errorMessage(error) }; }
    },
    logout, getToken: token, isAuthenticated: () => Boolean(token())
  };
  const resource = route => {
    async function request(method, id, body) {
      const accessToken = token();
      if (!accessToken) return { data: null, success: false, error: 'Sign in first.' };
      const path = `${baseUrl}${route}${id === undefined ? '' : '/' + encodeURIComponent(id)}`;
      try {
        const response = await http.request({ method, url: path, data: body, headers: { Authorization: `Bearer ${accessToken}` } });
        if (method === 'get' && !Array.isArray(response.data)) return { data: null, success: false, error: 'Unexpected server response.' };
        return { data: response.data, success: true, error: null };
      } catch (error) { return { data: null, success: false, error: errorMessage(error) }; }
    }
    return { list: () => request('get'), create: data => request('post', undefined, data), update: (id,data) => request('put', id,data), remove: id => request('delete', id) };
  };
  const patient = resource('/api/patients'), billing = resource('/api/billing');
  return { authService,
    patientService: { getPatients: patient.list, createPatient: patient.create, updatePatient: patient.update, deletePatient: patient.remove },
    billingService: { getBills: billing.list, createBill: billing.create, updateBill: billing.update, deleteBill: billing.remove } };
}
