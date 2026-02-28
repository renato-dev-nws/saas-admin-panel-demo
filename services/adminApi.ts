const BASE_URL = 'http://localhost:8081/api/v1/admin'

function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('admin_token')
  }
  return null
}

function authHeaders(): Record<string, string> {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(url: string, options: any = {}): Promise<T> {
  const headers = { ...authHeaders(), ...options.headers }
  try {
    return await $fetch<T>(url, {
      baseURL: BASE_URL,
      ...options,
      headers,
    })
  } catch (error: any) {
    if (error?.response?.status === 401) {
      localStorage.removeItem('admin_token')
      navigateTo('/login')
    }
    throw error
  }
}

export const adminApi = {
  // Auth
  login: (data: { email: string; password: string }) =>
    request<any>('/auth/login', { method: 'POST', body: data }),
  logout: () =>
    request<any>('/auth/logout', { method: 'POST' }),
  me: () =>
    request<any>('/auth/me'),
  changePassword: (data: { current_password: string; new_password: string }) =>
    request<any>('/auth/password', { method: 'PUT', body: data }),

  // Sys Users
  getUsers: (page = 1, pageSize = 20) =>
    request<any>(`/sys-users?page=${page}&page_size=${pageSize}`),
  createUser: (data: any) =>
    request<any>('/sys-users', { method: 'POST', body: data }),
  getUser: (id: string) =>
    request<any>(`/sys-users/${id}`),
  updateUser: (id: string, data: any) =>
    request<any>(`/sys-users/${id}`, { method: 'PUT', body: data }),
  deleteUser: (id: string) =>
    request<any>(`/sys-users/${id}`, { method: 'DELETE' }),
  getMyProfile: () =>
    request<any>('/sys-users/profile'),
  updateMyProfile: (data: any) =>
    request<any>('/sys-users/profile', { method: 'PUT', body: data }),
  getUserProfile: (id: string) =>
    request<any>(`/sys-users/${id}/profile`),
  updateUserProfile: (id: string, data: any) =>
    request<any>(`/sys-users/${id}/profile`, { method: 'PUT', body: data }),
  assignRole: (userId: string, roleId: number) =>
    request<any>(`/sys-users/${userId}/roles`, { method: 'POST', body: { role_id: roleId } }),
  removeRole: (userId: string, roleId: number) =>
    request<any>(`/sys-users/${userId}/roles/${roleId}`, { method: 'DELETE' }),

  // Roles
  getRoles: () =>
    request<any>('/roles'),
  createRole: (data: any) =>
    request<any>('/roles', { method: 'POST', body: data }),
  getRole: (id: number) =>
    request<any>(`/roles/${id}`),
  updateRole: (id: number, data: any) =>
    request<any>(`/roles/${id}`, { method: 'PUT', body: data }),
  deleteRole: (id: number) =>
    request<any>(`/roles/${id}`, { method: 'DELETE' }),

  // Permissions
  getPermissions: () =>
    request<any>('/permissions'),

  // Tenants
  getTenants: (page = 1, pageSize = 20) =>
    request<any>(`/tenants?page=${page}&page_size=${pageSize}`),
  createTenant: (data: any) =>
    request<any>('/tenants', { method: 'POST', body: data }),
  getTenant: (id: string) =>
    request<any>(`/tenants/${id}`),
  updateTenant: (id: string, data: any) =>
    request<any>(`/tenants/${id}`, { method: 'PUT', body: data }),
  deleteTenant: (id: string) =>
    request<any>(`/tenants/${id}`, { method: 'DELETE' }),
  updateTenantStatus: (id: string, status: string) =>
    request<any>(`/tenants/${id}/status`, { method: 'PUT', body: { status } }),
  changeTenantPlan: (id: string, data: any) =>
    request<any>(`/tenants/${id}/plan`, { method: 'PUT', body: data }),
  getTenantPlanHistory: (id: string) =>
    request<any>(`/tenants/${id}/plan-history`),
  getTenantMembers: (id: string) =>
    request<any>(`/tenants/${id}/members`),

  // Plans
  getPlans: () =>
    request<any>('/plans'),
  createPlan: (data: any) =>
    request<any>('/plans', { method: 'POST', body: data }),
  getPlan: (id: string) =>
    request<any>(`/plans/${id}`),
  updatePlan: (id: string, data: any) =>
    request<any>(`/plans/${id}`, { method: 'PUT', body: data }),
  deletePlan: (id: string) =>
    request<any>(`/plans/${id}`, { method: 'DELETE' }),
  addPlanFeature: (planId: string, featureId: string) =>
    request<any>(`/plans/${planId}/features`, { method: 'POST', body: { feature_id: featureId } }),
  removePlanFeature: (planId: string, featureId: string) =>
    request<any>(`/plans/${planId}/features/${featureId}`, { method: 'DELETE' }),

  // Features
  getFeatures: () =>
    request<any>('/features'),
  createFeature: (data: any) =>
    request<any>('/features', { method: 'POST', body: data }),
  getFeature: (id: string) =>
    request<any>(`/features/${id}`),
  updateFeature: (id: string, data: any) =>
    request<any>(`/features/${id}`, { method: 'PUT', body: data }),
  deleteFeature: (id: string) =>
    request<any>(`/features/${id}`, { method: 'DELETE' }),

  // Promotions
  getPromotions: () =>
    request<any>('/promotions'),
  createPromotion: (data: any) =>
    request<any>('/promotions', { method: 'POST', body: data }),
  getPromotion: (id: string) =>
    request<any>(`/promotions/${id}`),
  updatePromotion: (id: string, data: any) =>
    request<any>(`/promotions/${id}`, { method: 'PUT', body: data }),
  deletePromotion: (id: string) =>
    request<any>(`/promotions/${id}`, { method: 'DELETE' }),
}
