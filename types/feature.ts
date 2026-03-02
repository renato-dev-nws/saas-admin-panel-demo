export interface Feature {
  id: string
  title: string
  slug: string
  code: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  translations?: Record<string, Record<string, string>>
}

export interface FeatureRaw {
  ID: string
  Title: string
  Slug: string
  Code: string
  Description: string | null
  IsActive: boolean
  CreatedAt: string
  UpdatedAt: string
  Translations?: Record<string, Record<string, string>>
}

export interface CreateFeatureRequest {
  title: string
  slug: string
  code: string
  description?: string
  is_active: boolean
  translations?: Record<string, Record<string, string>>
}

export interface UpdateFeatureRequest {
  title?: string
  description?: string
  is_active?: boolean
  translations?: Record<string, Record<string, string>>
}

export function mapFeatureRaw(raw: FeatureRaw): Feature {
  return {
    id: raw.ID,
    title: raw.Title,
    slug: raw.Slug,
    code: raw.Code,
    description: raw.Description,
    is_active: raw.IsActive,
    created_at: raw.CreatedAt,
    updated_at: raw.UpdatedAt,
    translations: raw.Translations,
  }
}
