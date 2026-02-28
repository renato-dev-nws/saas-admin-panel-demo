import { defineStore } from 'pinia'
import { adminApi } from '~/services/adminApi'
import type { Promotion, CreatePromotionRequest, UpdatePromotionRequest } from '~/types/promotion'
import { mapPromotionRaw } from '~/types/promotion'

interface PromotionState {
  promotions: Promotion[]
  currentPromotion: Promotion | null
  loading: boolean
}

export const usePromotionStore = defineStore('promotion', {
  state: (): PromotionState => ({
    promotions: [],
    currentPromotion: null,
    loading: false,
  }),

  actions: {
    async fetchPromotions() {
      this.loading = true
      try {
        const res = await adminApi.getPromotions()
        this.promotions = (res.data || []).map(mapPromotionRaw)
      } finally {
        this.loading = false
      }
    },

    async fetchPromotion(id: string) {
      this.loading = true
      try {
        const raw = await adminApi.getPromotion(id)
        this.currentPromotion = mapPromotionRaw(raw)
      } finally {
        this.loading = false
      }
    },

    async createPromotion(data: CreatePromotionRequest) {
      return await adminApi.createPromotion(data)
    },

    async updatePromotion(id: string, data: UpdatePromotionRequest) {
      await adminApi.updatePromotion(id, data)
    },

    async deactivatePromotion(id: string) {
      await adminApi.deletePromotion(id)
    },
  },
})
