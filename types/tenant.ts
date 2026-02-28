export interface Tenant {
  id: string
  name: string
  url_code: string
  subdomain: string
  is_company: boolean
  company_name: string | null
  custom_domain: string | null
  status: 'active' | 'suspended' | 'cancelled'
  created_at: string
  updated_at: string
  plan_name: string | null
  billing_cycle: string | null
  contracted_price: number | null
}

export interface TenantRaw {
  ID: string
  Name: string
  URLCode: string
  Subdomain: string
  IsCompany: boolean
  CompanyName: string | null
  CustomDomain: string | null
  Status: 'active' | 'suspended' | 'cancelled'
  CreatedAt: string
  UpdatedAt: string
  PlanName: string | null
  BillingCycle: string | null
  ContractedPrice: number | null
}

export interface TenantMember {
  user_id: string
  name: string
  email: string
  status: string
  is_owner: boolean
  role_id: string | null
  role_title: string | null
  role_slug: string | null
  full_name: string | null
  avatar_url: string | null
}

export interface TenantMemberRaw {
  UserID: string
  Name: string
  Email: string
  Status: string
  IsOwner: boolean
  RoleID: string | null
  RoleTitle: string | null
  RoleSlug: string | null
  FullName: string | null
  AvatarURL: string | null
}

export interface CreateTenantRequest {
  name: string
  subdomain: string
  is_company: boolean
  company_name?: string
  plan_id: string
  billing_cycle: string
  promotion_id?: string
  owner_email?: string
  owner_full_name?: string
  owner_password?: string
}

export interface UpdateTenantRequest {
  name?: string
  is_company?: boolean
  company_name?: string
  custom_domain?: string
}

export interface UpdateTenantStatusRequest {
  status: 'active' | 'suspended' | 'cancelled'
}

export interface ChangePlanRequest {
  plan_id: string
  billing_cycle: string
  promotion_id?: string
  reason?: string
}

export interface TenantPlanHistory {
  id: string
  plan_id: string
  plan_name: string
  billing_cycle: string
  base_price: number
  contracted_price: number
  promo_price: number | null
  promo_expires_at: string | null
  is_active: boolean
  started_at: string
  ended_at: string | null
}

export interface TenantPlanHistoryRaw {
  ID: string
  PlanID: string
  PlanName: string
  BillingCycle: string
  BasePrice: number
  ContractedPrice: number
  PromoPrice: number | null
  PromoExpiresAt: string | null
  IsActive: boolean
  StartedAt: string
  EndedAt: string | null
}

export function mapTenantRaw(raw: TenantRaw): Tenant {
  return {
    id: raw.ID,
    name: raw.Name,
    url_code: raw.URLCode,
    subdomain: raw.Subdomain,
    is_company: raw.IsCompany,
    company_name: raw.CompanyName,
    custom_domain: raw.CustomDomain,
    status: raw.Status,
    created_at: raw.CreatedAt,
    updated_at: raw.UpdatedAt,
    plan_name: raw.PlanName,
    billing_cycle: raw.BillingCycle,
    contracted_price: raw.ContractedPrice
  }
}

export function mapTenantMemberRaw(raw: TenantMemberRaw): TenantMember {
  return {
    user_id: raw.UserID,
    name: raw.Name,
    email: raw.Email,
    status: raw.Status,
    is_owner: raw.IsOwner,
    role_id: raw.RoleID,
    role_title: raw.RoleTitle,
    role_slug: raw.RoleSlug,
    full_name: raw.FullName,
    avatar_url: raw.AvatarURL,
  }
}

export function mapTenantPlanHistoryRaw(raw: TenantPlanHistoryRaw): TenantPlanHistory {
  return {
    id: raw.ID,
    plan_id: raw.PlanID,
    plan_name: raw.PlanName,
    billing_cycle: raw.BillingCycle,
    base_price: raw.BasePrice,
    contracted_price: raw.ContractedPrice,
    promo_price: raw.PromoPrice,
    promo_expires_at: raw.PromoExpiresAt,
    is_active: raw.IsActive,
    started_at: raw.StartedAt,
    ended_at: raw.EndedAt,
  }
}
