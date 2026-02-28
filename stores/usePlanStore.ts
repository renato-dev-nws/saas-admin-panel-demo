import { defineStore } from 'pinia'
import { adminApi } from '~/services/adminApi'
import type { Plan, CreatePlanRequest, UpdatePlanRequest } from '~/types/plan'
import { mapPlanRaw } from '~/types/plan'

interface PlanState {
  plans: Plan[]
  currentPlan: Plan | null
  loading: boolean
}

export const usePlanStore = defineStore('plan', {
  state: (): PlanState => ({
    plans: [],
    currentPlan: null,
    loading: false,
  }),

  actions: {
    async fetchPlans() {
      this.loading = true
      try {
        const res = await adminApi.getPlans()
        this.plans = (res.data || []).map(mapPlanRaw)
      } finally {
        this.loading = false
      }
    },

    async fetchPlan(id: string) {
      this.loading = true
      try {
        const raw = await adminApi.getPlan(id)
        this.currentPlan = mapPlanRaw(raw)
      } finally {
        this.loading = false
      }
    },

    async createPlan(data: CreatePlanRequest) {
      const res = await adminApi.createPlan(data)
      return res
    },

    async updatePlan(id: string, data: UpdatePlanRequest) {
      await adminApi.updatePlan(id, data)
    },

    async deletePlan(id: string) {
      await adminApi.deletePlan(id)
    },

    async addFeature(planId: string, featureId: string) {
      await adminApi.addPlanFeature(planId, featureId)
    },

    async removeFeature(planId: string, featureId: string) {
      await adminApi.removePlanFeature(planId, featureId)
    },
  },
})
