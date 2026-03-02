export interface Plan {
  id: string
  name: string
  description: string | null
  plan_type: 'individual' | 'business'
  price: number
  max_users: number
  is_multilang: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  features: PlanFeature[]
  translations?: Record<string, Record<string, string>>
}

export interface PlanRaw {
  ID: string
  Name: string
  Description: string | null
  PlanType: 'individual' | 'business'
  Price: number
  MaxUsers: number
  IsMultilang: boolean
  IsActive: boolean
  CreatedAt: string
  UpdatedAt: string
  Features: PlanFeatureRaw[] | null
  Translations?: Record<string, Record<string, string>>
}

export interface PlanFeature {
  id: string
  title: string
  slug: string
  code: string
}

export interface PlanFeatureRaw {
  ID: string
  Title: string
  Slug: string
  Code: string
}

export interface CreatePlanRequest {
  name: string
  description?: string
  plan_type: 'individual' | 'business'
  price: number
  max_users?: number
  is_multilang?: boolean
  feature_ids?: string[]
  translations?: Record<string, Record<string, string>>
}

export interface UpdatePlanRequest {
  name?: string
  description?: string
  price?: number
  max_users?: number
  is_multilang?: boolean
  is_active?: boolean
  translations?: Record<string, Record<string, string>>
}

export function mapPlanRaw(raw: PlanRaw): Plan {
  return {
    id: raw.ID,
    name: raw.Name,
    description: raw.Description,
    plan_type: raw.PlanType,
    price: raw.Price,
    max_users: raw.MaxUsers,
    is_multilang: raw.IsMultilang,
    is_active: raw.IsActive,
    created_at: raw.CreatedAt,
    updated_at: raw.UpdatedAt,
    translations: raw.Translations,
    features: (raw.Features || []).map(f => ({
      id: f.ID,
      title: f.Title,
      slug: f.Slug,
      code: f.Code,
    }))
  }
}
