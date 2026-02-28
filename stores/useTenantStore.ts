import { defineStore } from 'pinia'
import { adminApi } from '~/services/adminApi'
import type { Tenant, TenantMember, TenantPlanHistory, CreateTenantRequest, UpdateTenantRequest, ChangePlanRequest } from '~/types/tenant'
import { mapTenantRaw, mapTenantMemberRaw, mapTenantPlanHistoryRaw } from '~/types/tenant'

interface TenantState {
  tenants: Tenant[]
  currentTenant: Tenant | null
  members: TenantMember[]
  planHistory: TenantPlanHistory[]
  total: number
  loading: boolean
}

export const useTenantStore = defineStore('tenant', {
  state: (): TenantState => ({
    tenants: [],
    currentTenant: null,
    members: [],
    planHistory: [],
    total: 0,
    loading: false,
  }),

  actions: {
    async fetchTenants(page = 1, pageSize = 20) {
      this.loading = true
      try {
        const res = await adminApi.getTenants(page, pageSize)
        this.tenants = (res.data || []).map(mapTenantRaw)
        this.total = res.total || 0
      } finally {
        this.loading = false
      }
    },

    async fetchTenant(id: string) {
      this.loading = true
      try {
        const raw = await adminApi.getTenant(id)
        this.currentTenant = mapTenantRaw(raw)
      } finally {
        this.loading = false
      }
    },

    async createTenant(data: CreateTenantRequest) {
      return await adminApi.createTenant(data)
    },

    async updateTenant(id: string, data: UpdateTenantRequest) {
      await adminApi.updateTenant(id, data)
    },

    async deleteTenant(id: string) {
      await adminApi.deleteTenant(id)
    },

    async updateStatus(id: string, status: string) {
      await adminApi.updateTenantStatus(id, status)
    },

    async changePlan(id: string, data: ChangePlanRequest) {
      await adminApi.changeTenantPlan(id, data)
    },

    async fetchMembers(id: string) {
      const res = await adminApi.getTenantMembers(id)
      this.members = (res.data || []).map(mapTenantMemberRaw)
    },

    async fetchPlanHistory(id: string) {
      const res = await adminApi.getTenantPlanHistory(id)
      this.planHistory = (res.data || []).map(mapTenantPlanHistoryRaw)
    },
  },
})
