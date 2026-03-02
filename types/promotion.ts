export interface Promotion {
  id: string
  name: string
  description: string | null
  discount_type: 'percent' | 'fixed'
  discount_value: number
  duration_months: number
  valid_from: string
  valid_until: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  translations?: Record<string, Record<string, string>>
}

export interface PromotionRaw {
  ID: string
  Name: string
  Description: string | null
  DiscountType: 'percent' | 'fixed'
  DiscountValue: number
  DurationMonths: number
  ValidFrom: string
  ValidUntil: string | null
  IsActive: boolean
  CreatedAt: string
  UpdatedAt: string
  Translations?: Record<string, Record<string, string>>
}

export interface CreatePromotionRequest {
  name: string
  description?: string
  discount_type: 'percent' | 'fixed'
  discount_value: number
  duration_months: number
  valid_from?: string
  valid_until?: string
  translations?: Record<string, Record<string, string>>
}

export interface UpdatePromotionRequest {
  name?: string
  description?: string
  discount_type?: 'percent' | 'fixed'
  discount_value?: number
  duration_months?: number
  valid_from?: string
  valid_until?: string
  is_active?: boolean
  translations?: Record<string, Record<string, string>>
}

export function mapPromotionRaw(raw: PromotionRaw): Promotion {
  return {
    id: raw.ID,
    name: raw.Name,
    description: raw.Description,
    discount_type: raw.DiscountType,
    discount_value: raw.DiscountValue,
    duration_months: raw.DurationMonths,
    valid_from: raw.ValidFrom,
    valid_until: raw.ValidUntil,
    is_active: raw.IsActive,
    created_at: raw.CreatedAt,
    updated_at: raw.UpdatedAt,
    translations: raw.Translations,
  }
}
