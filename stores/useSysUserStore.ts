import { defineStore } from 'pinia'
import { adminApi } from '~/services/adminApi'
import type { AdminUser, AdminProfile, CreateAdminRequest, UpdateAdminRequest, UpdateProfileRequest } from '~/types/admin'

interface SysUserState {
  users: AdminUser[]
  currentUser: AdminUser | null
  total: number
  loading: boolean
}

export const useSysUserStore = defineStore('sysUser', {
  state: (): SysUserState => ({
    users: [],
    currentUser: null,
    total: 0,
    loading: false,
  }),

  actions: {
    async fetchUsers(page = 1, pageSize = 20) {
      this.loading = true
      try {
        const res = await adminApi.getUsers(page, pageSize)
        this.users = res.data || []
        this.total = res.total || 0
      } finally {
        this.loading = false
      }
    },

    async fetchUser(id: string) {
      this.loading = true
      try {
        this.currentUser = await adminApi.getUser(id)
      } finally {
        this.loading = false
      }
    },

    async createUser(data: CreateAdminRequest) {
      return await adminApi.createUser(data)
    },

    async updateUser(id: string, data: UpdateAdminRequest) {
      await adminApi.updateUser(id, data)
    },

    async deleteUser(id: string) {
      await adminApi.deleteUser(id)
    },

    async fetchProfile(id: string): Promise<AdminProfile> {
      return await adminApi.getUserProfile(id)
    },

    async updateProfile(id: string, data: UpdateProfileRequest) {
      await adminApi.updateUserProfile(id, data)
    },

    async assignRole(userId: string, roleId: number) {
      await adminApi.assignRole(userId, roleId)
    },

    async removeRole(userId: string, roleId: number) {
      await adminApi.removeRole(userId, roleId)
    },
  },
})
