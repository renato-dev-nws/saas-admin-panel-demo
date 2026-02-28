import { defineStore } from 'pinia'
import { adminApi } from '~/services/adminApi'
import type { AdminRole, AdminPermission, CreateRoleRequest, UpdateRoleRequest } from '~/types/admin'

interface RoleState {
  roles: AdminRole[]
  currentRole: AdminRole | null
  permissions: AdminPermission[]
  loading: boolean
}

export const useRoleStore = defineStore('role', {
  state: (): RoleState => ({
    roles: [],
    currentRole: null,
    permissions: [],
    loading: false,
  }),

  actions: {
    async fetchRoles() {
      this.loading = true
      try {
        const res = await adminApi.getRoles()
        this.roles = res.data || []
      } finally {
        this.loading = false
      }
    },

    async fetchRole(id: number) {
      this.loading = true
      try {
        this.currentRole = await adminApi.getRole(id)
      } finally {
        this.loading = false
      }
    },

    async createRole(data: CreateRoleRequest) {
      return await adminApi.createRole(data)
    },

    async updateRole(id: number, data: UpdateRoleRequest) {
      await adminApi.updateRole(id, data)
    },

    async deleteRole(id: number) {
      await adminApi.deleteRole(id)
    },

    async fetchPermissions() {
      const res = await adminApi.getPermissions()
      this.permissions = res.data || []
    },
  },
})
