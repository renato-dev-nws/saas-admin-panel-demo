import { defineStore } from 'pinia'
import { adminApi } from '~/services/adminApi'
import type { Feature, CreateFeatureRequest, UpdateFeatureRequest } from '~/types/feature'
import { mapFeatureRaw } from '~/types/feature'

interface FeatureState {
  features: Feature[]
  currentFeature: Feature | null
  loading: boolean
}

export const useFeatureStore = defineStore('feature', {
  state: (): FeatureState => ({
    features: [],
    currentFeature: null,
    loading: false,
  }),

  actions: {
    async fetchFeatures() {
      this.loading = true
      try {
        const res = await adminApi.getFeatures()
        this.features = (res.data || []).map(mapFeatureRaw)
      } finally {
        this.loading = false
      }
    },

    async fetchFeature(id: string) {
      this.loading = true
      try {
        const raw = await adminApi.getFeature(id)
        this.currentFeature = mapFeatureRaw(raw)
      } finally {
        this.loading = false
      }
    },

    async createFeature(data: CreateFeatureRequest) {
      return await adminApi.createFeature(data)
    },

    async updateFeature(id: string, data: UpdateFeatureRequest) {
      await adminApi.updateFeature(id, data)
    },

    async deleteFeature(id: string) {
      await adminApi.deleteFeature(id)
    },
  },
})
