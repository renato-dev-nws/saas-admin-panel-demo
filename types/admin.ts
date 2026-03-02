export interface AdminUser {
  id: string
  email: string
  name: string | null
  status: 'active' | 'inactive' | 'suspended'
  profile?: AdminProfile
  roles?: AdminRole[]
  permissions?: string[]
  created_at?: string
  updated_at?: string
}

export interface AdminProfile {
  admin_user_id?: string
  full_name: string | null
  title: string | null
  bio: string | null
  avatar_url: string | null
  social_links: Record<string, string>
  created_at?: string
  updated_at?: string
}

export interface AdminRole {
  id: number
  title: string
  slug: string
  description?: string | null
  created_at?: string
  updated_at?: string
  translations?: Record<string, Record<string, string>>
}

export interface AdminPermission {
  id: number
  title: string
  slug: string
  description?: string | null
  created_at?: string
  updated_at?: string
}

export interface CreateAdminRequest {
  email: string
  password: string
  full_name?: string
  role_slug?: string
}

export interface UpdateAdminRequest {
  name?: string
  email?: string
  status?: 'active' | 'inactive' | 'suspended'
}

export interface UpdateProfileRequest {
  full_name?: string
  title?: string
  bio?: string
  social_links?: Record<string, string>
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

export interface CreateRoleRequest {
  title: string
  slug: string
  description?: string
  translations?: Record<string, Record<string, string>>
}

export interface UpdateRoleRequest {
  title?: string
  description?: string
  translations?: Record<string, Record<string, string>>
}

export interface AssignRoleRequest {
  role_id: number
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  admin: AdminUser
}
