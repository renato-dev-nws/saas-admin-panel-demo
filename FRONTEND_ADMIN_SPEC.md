# FRONTEND_ADMIN_SPEC.md — Painel Administrativo SaaS

> Especificação completa para o frontend do **painel administrativo** do sistema SaaS.
> Abrange todas as rotas, páginas, componentes, stores e regras da **admin-api** (`localhost:8081`).

---

## 1. Stack & Convenções

| Camada | Tecnologia |
|---|---|
| Framework | **Nuxt 3** (SSR desativado — `ssr: false`, SPA) |
| UI Kit | **PrimeVue 4** — tema **Aura** |
| CSS | **Tailwind CSS** |
| Estado | **Pinia** |
| Ícones | **Iconify** (`@iconify/vue`) |
| HTTP | `$fetch` nativo do Nuxt (ou `useFetch`) |
| Autenticação | JWT Bearer — header `Authorization: Bearer <token>` |

### Convenções de código
- Composables em `composables/` com prefixo `use` (ex.: `useAdminAuth.ts`)
- Stores em `stores/` com prefixo `use` e sufixo `Store` (ex.: `useAuthStore.ts`)
- Componentes em `components/` organizados por domínio (ex.: `components/tenants/TenantTable.vue`)
- Páginas em `pages/` seguindo rotas do Nuxt 3 file-based routing
- Tipagens em `types/` (ex.: `types/admin.ts`, `types/tenant.ts`)
- Serviços API em `services/` (ex.: `services/adminApi.ts`)
- Middleware de rota em `middleware/` (ex.: `middleware/auth.global.ts`)

---

## 2. Base URL & Endpoints

```
BASE_URL = http://localhost:8081/api/v1/admin
```

Todas as requisições autenticadas enviam:
```
Authorization: Bearer <jwt_token>
```

---

## 3. Autenticação (Auth)

### 3.1 Login — `POST /auth/login`

**Página:** `/login`
**Layout:** `auth` (sem sidebar, sem header — tela centralizada)

#### Request
```json
{
  "email": "admin@saas.com",       // required, email
  "password": "admin123"            // required
}
```

#### Response `200`
```json
{
  "token": "eyJhbGciOi...",
  "admin": {
    "id": "uuid",
    "email": "admin@saas.com",
    "name": "System Administrator",
    "status": "active",
    "profile": {
      "full_name": "System Administrator",
      "title": "Platform Admin",
      "bio": null,
      "avatar_url": null,
      "social_links": {}
    },
    "roles": [
      { "id": 1, "title": "Super Admin", "slug": "super_admin" }
    ],
    "permissions": ["manage_tenants", "view_tenants", "manage_plans", "manage_features", "manage_sys_users", "view_analytics", "manage_billing"]
  }
}
```

#### Erros
| Status | error | Ação |
|---|---|---|
| 400 | `{ "field": "message" }` | Exibir erros de validação por campo |
| 401 | `"invalid_credentials"` | Toast de credenciais inválidas |
| 401 | `"account_inactive"` | Toast de conta desativada |

#### Comportamento
1. Formulário com campos `email` e `password`
2. Ao logar: salvar `token` no `localStorage` e dados do admin no store
3. Redirecionar para `/dashboard`
4. **NÃO há página de registro** — admins são criados internamente

### 3.2 Logout — `POST /auth/logout`

#### Comportamento
1. Chamar `POST /auth/logout` com token no header
2. Limpar `token` e dados do store
3. Redirecionar para `/login`

### 3.3 Dados do Admin Logado — `GET /auth/me`

#### Response `200`
Mesmo formato do campo `admin` na resposta de login (com `profile`, `roles` e `permissions`).

#### Uso
- Chamar no bootstrap da aplicação (middleware global) para validar sessão
- Se retornar 401/404, redirecionar para `/login`

### 3.4 Alterar Senha — `PUT /auth/password`

**Local:** Modal/página de configurações do perfil

#### Request
```json
{
  "current_password": "admin123",        // required
  "new_password": "newpassword123"       // required, min 6
}
```

#### Response `200`
```json
{ "message": "password_updated" }
```

#### Erros
| Status | error | Ação |
|---|---|---|
| 400 | `"invalid_current_password"` | Toast de senha atual incorreta |

---

## 4. Bootstrap & Middleware de Rota

### 4.1 Middleware Global (`middleware/auth.global.ts`)

```
Em cada navegação:
1. Se a rota é `/login` → permitir (rota pública)
2. Se NÃO tem token no localStorage → redirecionar para `/login`
3. Se tem token, mas store vazio → chamar GET /auth/me
   - Se falhar (401/404) → limpar token, redirecionar para /login
   - Se sucesso → preencher store (admin, permissions)
4. Prosseguir para a rota
```

### 4.2 Auth Store (`stores/useAuthStore.ts`)

```typescript
interface AuthState {
  token: string | null
  admin: AdminUser | null
  permissions: string[]
}

// Getters
isAuthenticated: boolean
hasPermission(slug: string): boolean
isSuper: boolean  // verifica se tem role super_admin
adminName: string
adminEmail: string

// Actions
login(email, password): Promise<void>
logout(): Promise<void>
fetchMe(): Promise<void>
```

---

## 5. Layouts

### 5.1 Layout `auth`
- Tela cheia centralizada (fundo neutro)
- Logo do sistema SaaS
- Card de login centralizado
- Usado em: `/login`

### 5.2 Layout `admin` (padrão)
- **Sidebar** fixa à esquerda (colapsável)
- **Header** com: nome do admin, avatar, dropdown (perfil, alterar senha, logout)
- **Área de conteúdo** principal
- Menu da sidebar dinâmico baseado em permissões

#### Menu da Sidebar

| Ícone | Rótulo | Rota | Permissão Requerida |
|---|---|---|---|
| `mdi:view-dashboard` | Dashboard | `/dashboard` | _(qualquer admin)_ |
| `mdi:domain` | Tenants | `/tenants` | `view_tenants` |
| `mdi:clipboard-list` | Planos | `/plans` | `manage_plans` |
| `mdi:puzzle` | Features | `/features` | `manage_features` |
| `mdi:tag-multiple` | Promoções | `/promotions` | `manage_billing` |
| `mdi:account-group` | Sys Users | `/sys-users` | `manage_sys_users` |
| `mdi:shield-lock` | Roles | `/roles` | `manage_sys_users` |
| `mdi:cog` | Configurações | `/settings` | _(qualquer admin)_ |

> Itens sem a permissão necessária **NÃO devem aparecer** no menu.

---

## 6. Sistema de Permissões

### 6.1 Permissões Disponíveis (seeded)

| Slug | Descrição |
|---|---|
| `manage_tenants` | Criar, editar, remover tenants, alterar status |
| `view_tenants` | Visualizar lista e detalhes de tenants |
| `manage_plans` | CRUD de planos, alterar plano de tenant |
| `manage_features` | CRUD de features do sistema |
| `manage_sys_users` | CRUD de administradores do sistema |
| `view_analytics` | Visualizar analytics/dashboards |
| `manage_billing` | Gerenciar billing e promoções |

### 6.2 Roles Seeded

| Role | Permissões |
|---|---|
| `super_admin` | **TODAS** |
| `admin` | `manage_tenants`, `view_tenants`, `manage_plans`, `manage_features` |
| `support` | `view_tenants` |
| `viewer` | `view_tenants`, `view_analytics` |

### 6.3 Composable `usePermission`

```typescript
// composables/usePermission.ts
export function usePermission() {
  const auth = useAuthStore()

  const can = (permission: string): boolean => {
    return auth.permissions.includes(permission)
  }

  const canAny = (permissions: string[]): boolean => {
    return permissions.some(p => auth.permissions.includes(p))
  }

  const canAll = (permissions: string[]): boolean => {
    return permissions.every(p => auth.permissions.includes(p))
  }

  return { can, canAny, canAll }
}
```

### 6.4 Diretiva `v-can`

```vue
<!-- Exibe somente se admin tem a permissão -->
<Button v-can="'manage_tenants'" label="Novo Tenant" />
```

### 6.5 Middleware de Rota por Permissão

```typescript
// middleware/permission.ts
// Definir nas páginas via definePageMeta:
definePageMeta({
  middleware: 'permission',
  requiredPermission: 'manage_tenants'
})
```

Se a permissão não existir, redirecionar para `/dashboard` com toast de acesso negado.

---

## 7. Tipos TypeScript

### 7.1 Admin Types (`types/admin.ts`)

```typescript
interface AdminUser {
  id: string
  email: string
  name: string | null
  status: 'active' | 'inactive' | 'suspended'
  profile?: AdminProfile
  roles?: AdminRole[]
  permissions?: string[]
}

interface AdminProfile {
  full_name: string | null
  title: string | null
  bio: string | null
  avatar_url: string | null
  social_links: Record<string, string>
}

interface AdminRole {
  id: number
  title: string
  slug: string
  description?: string | null
  created_at?: string
  updated_at?: string
}

interface AdminPermission {
  id: number
  title: string
  slug: string
  description?: string | null
  created_at?: string
  updated_at?: string
}

interface CreateAdminRequest {
  email: string           // required, email
  password: string        // required, min 6
  full_name?: string
  role_slug?: string
}

interface UpdateAdminRequest {
  name?: string
  email?: string
  status?: 'active' | 'inactive' | 'suspended'
}

interface UpdateProfileRequest {
  full_name?: string
  title?: string
  bio?: string
  social_links?: Record<string, string>
}

interface ChangePasswordRequest {
  current_password: string
  new_password: string     // min 6
}

interface CreateRoleRequest {
  title: string           // required
  slug: string            // required
  description?: string
}

interface UpdateRoleRequest {
  title?: string
  description?: string
}

interface AssignRoleRequest {
  role_id: number         // required
}
```

### 7.2 Tenant Types (`types/tenant.ts`)

```typescript
interface Tenant {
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

interface TenantMember {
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

interface CreateTenantRequest {
  name: string               // required
  subdomain: string          // required
  is_company: boolean
  company_name?: string
  plan_id: string            // required
  billing_cycle: string      // required: monthly | quarterly | semiannual | annual
  promotion_id?: string
  owner_email?: string
  owner_full_name?: string
  owner_password?: string
}

interface UpdateTenantRequest {
  name?: string
  is_company?: boolean
  company_name?: string
  custom_domain?: string
}

interface UpdateTenantStatusRequest {
  status: 'active' | 'suspended' | 'cancelled'   // required
}

interface ChangePlanRequest {
  plan_id: string            // required
  billing_cycle: string      // required
  promotion_id?: string
  reason?: string
}

interface TenantPlanHistory {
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
```

### 7.3 Plan Types (`types/plan.ts`)

```typescript
interface Plan {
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
}

interface PlanFeature {
  id: string
  title: string
  slug: string
  code: string
}

interface CreatePlanRequest {
  name: string               // required
  description?: string
  plan_type: 'individual' | 'business'   // required
  price: number              // required
  max_users?: number         // default 1
  is_multilang?: boolean
  feature_ids?: string[]
}

interface UpdatePlanRequest {
  name?: string
  description?: string
  price?: number
  max_users?: number
  is_multilang?: boolean
  is_active?: boolean
}
```

### 7.4 Feature Types (`types/feature.ts`)

```typescript
interface Feature {
  id: string
  title: string
  slug: string
  code: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

interface CreateFeatureRequest {
  title: string             // required
  slug: string              // required
  code: string              // required (max 10 chars)
  description?: string
  is_active: boolean
}

interface UpdateFeatureRequest {
  title?: string
  description?: string
  is_active?: boolean
}
```

### 7.5 Promotion Types (`types/promotion.ts`)

```typescript
interface Promotion {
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
}

interface CreatePromotionRequest {
  name: string               // required
  description?: string
  discount_type: 'percent' | 'fixed'   // required
  discount_value: number     // required
  duration_months: number    // required
  valid_from?: string        // ISO date (defaults to NOW)
  valid_until?: string       // ISO date
}

interface UpdatePromotionRequest {
  name?: string
  description?: string
  discount_type?: 'percent' | 'fixed'
  discount_value?: number
  duration_months?: number
  valid_from?: string
  valid_until?: string
  is_active?: boolean
}
```

### 7.6 Shared Types (`types/shared.ts`)

```typescript
interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  page_size: number
}

interface DataListResponse<T> {
  data: T[]
}

interface MessageResponse {
  message: string
}

interface ErrorResponse {
  error: string | Record<string, string>
}
```

---

## 8. Serviço API (`services/adminApi.ts`)

```typescript
// Configurar $fetch com baseURL e interceptor de auth
const api = $fetch.create({
  baseURL: 'http://localhost:8081/api/v1/admin',
  onRequest({ options }) {
    const token = localStorage.getItem('admin_token')
    if (token) {
      options.headers = { ...options.headers, Authorization: `Bearer ${token}` }
    }
  },
  onResponseError({ response }) {
    if (response.status === 401) {
      // Token inválido/expirado → limpar e redirecionar
      localStorage.removeItem('admin_token')
      navigateTo('/login')
    }
  }
})
```

---

## 9. Páginas & Funcionalidades

### 9.1 Dashboard — `/dashboard`

**Permissão:** nenhuma específica (qualquer admin autenticado)
**Layout:** `admin`

#### Conteúdo sugerido
- Cards de resumo: total de tenants, total de planos ativos, total de features, total de admins
- Gráfico de novos tenants (últimos meses)
- Lista de tenants recentes
- Alertas (promoções expirando, etc.)

> **Nota:** A API atual não possui endpoint de analytics. Os cards podem ser construídos a partir das listas existentes ou futuros endpoints dedicados.

---

### 9.2 Tenants — `/tenants`

**Permissão:** `view_tenants` (para listar/ver), `manage_tenants` (para criar/editar/remover)

#### 9.2.1 Listagem — `/tenants`

**Endpoint:** `GET /tenants?page=1&page_size=20`

#### Response
```json
{
  "data": [
    {
      "ID": "uuid",
      "Name": "Acme Corp",
      "URLCode": "abc12def345",
      "Subdomain": "acme",
      "IsCompany": true,
      "CompanyName": "Acme Corp Ltda",
      "CustomDomain": null,
      "Status": "active",
      "CreatedAt": "2024-01-01T...",
      "UpdatedAt": "2024-01-01T...",
      "PlanName": "Business",
      "BillingCycle": "monthly",
      "ContractedPrice": 99.90
    }
  ],
  "total": 50,
  "page": 1,
  "page_size": 20
}
```

#### Componentes da página
- **DataTable** (PrimeVue) com colunas: Nome, Subdomínio, Status (Badge), Plano, Ciclo, Preço, Data criação, Ações
- **Paginação** server-side via `page` e `page_size`
- Status badges: `active` → verde, `suspended` → amarelo, `cancelled` → vermelho
- Botão "Novo Tenant" (se `manage_tenants`)
- Ações por linha: Ver, Editar, Alterar Status, Alterar Plano, Remover (se `manage_tenants`)

#### 9.2.2 Criar Tenant — `/tenants/create`

**Endpoint:** `POST /tenants`
**Permissão:** `manage_tenants`

#### Formulário
| Campo | Tipo | Regra |
|---|---|---|
| `name` | InputText | required |
| `subdomain` | InputText | required |
| `is_company` | Checkbox | — |
| `company_name` | InputText | visível se `is_company` |
| `plan_id` | Dropdown (planos) | required |
| `billing_cycle` | Dropdown | required: `monthly`, `quarterly`, `semiannual`, `annual` |
| `promotion_id` | Dropdown (promoções ativas) | opcional |
| `owner_email` | InputText | opcional (email) |
| `owner_full_name` | InputText | visível se `owner_email` preenchido |
| `owner_password` | Password | visível se `owner_email` preenchido |

#### Response `201`
```json
{
  "tenant": { "id": "uuid", "name": "Acme", "url_code": "abc12def345", "status": "active" },
  "owner": { "user_id": "uuid", "email": "owner@acme.com", "name": "João" }
}
```

> Após criar, exibir dialog de sucesso com dados do tenant e do owner (se criado).

#### 9.2.3 Detalhe do Tenant — `/tenants/[id]`

**Endpoint:** `GET /tenants/:id`
**Permissão:** `view_tenants`

#### Abas do detalhe

**Aba 1 — Informações**
- Dados gerais: nome, subdomínio, url_code, status, custom_domain, is_company, company_name
- Plano atual: nome do plano, ciclo, preço contratado
- Botão "Editar" (se `manage_tenants`)

**Aba 2 — Membros**
**Endpoint:** `GET /tenants/:id/members`

```json
{
  "data": [
    {
      "UserID": "uuid",
      "Name": "João",
      "Email": "joao@acme.com",
      "Status": "active",
      "IsOwner": true,
      "RoleID": "uuid",
      "RoleTitle": "Owner",
      "RoleSlug": "owner",
      "FullName": "João Silva",
      "AvatarURL": null
    }
  ]
}
```

- DataTable com: Avatar+Nome, Email, Role (Badge), Owner (ícone), Status
- **Somente leitura** (administração de membros é pelo backoffice do tenant)

**Aba 3 — Histórico de Planos**
**Endpoint:** `GET /tenants/:id/plan-history`

```json
{
  "data": [
    {
      "ID": "uuid",
      "PlanID": "uuid",
      "PlanName": "Business",
      "BillingCycle": "monthly",
      "BasePrice": 99.90,
      "ContractedPrice": 99.90,
      "PromoPrice": 79.90,
      "PromoExpiresAt": "2025-06-01T...",
      "IsActive": true,
      "StartedAt": "2024-01-01T...",
      "EndedAt": null
    }
  ]
}
```

- Timeline/DataTable com histórico de mudanças de plano
- Indicar plano ativo com badge

#### 9.2.4 Editar Tenant — `/tenants/[id]/edit`

**Endpoint:** `PUT /tenants/:id`
**Permissão:** `manage_tenants`

#### Formulário
| Campo | Tipo |
|---|---|
| `name` | InputText |
| `is_company` | Checkbox |
| `company_name` | InputText |
| `custom_domain` | InputText |

#### 9.2.5 Alterar Status

**Endpoint:** `PUT /tenants/:id/status`
**Permissão:** `manage_tenants`

```json
{ "status": "suspended" }
```

- Dialog de confirmação com Dropdown de status: `active`, `suspended`, `cancelled`
- Toast de sucesso/erro

#### 9.2.6 Alterar Plano

**Endpoint:** `PUT /tenants/:id/plan`
**Permissão:** `manage_plans`

#### Formulário (Dialog/Modal)
| Campo | Tipo |
|---|---|
| `plan_id` | Dropdown (planos) |
| `billing_cycle` | Dropdown |
| `promotion_id` | Dropdown (promoções, opcional) |
| `reason` | Textarea |

#### 9.2.7 Remover Tenant

**Endpoint:** `DELETE /tenants/:id`
**Permissão:** `manage_tenants`

- Dialog de confirmação com texto "Esta ação não pode ser desfeita"
- Soft delete (altera status para `cancelled`)

---

### 9.3 Planos — `/plans`

**Permissão:** `manage_plans` (para CRUD)

#### 9.3.1 Listagem — `/plans`

**Endpoint:** `GET /plans`

#### Response
```json
{
  "data": [
    {
      "ID": "uuid",
      "Name": "Starter",
      "Description": "Plano inicial",
      "PlanType": "individual",
      "Price": 29.90,
      "MaxUsers": 1,
      "IsMultilang": false,
      "IsActive": true,
      "CreatedAt": "...",
      "UpdatedAt": "...",
      "Features": [
        { "ID": "uuid", "Title": "Products", "Slug": "products", "Code": "prod" }
      ]
    }
  ]
}
```

#### Componentes
- **DataTable** com: Nome, Tipo (Badge), Preço (formatado R$), Max Users, Multilang (ícone), Ativo (Badge), Features (Tags), Ações
- Botão "Novo Plano"
- Ações: Ver, Editar, Gerenciar Features, Remover

#### 9.3.2 Criar Plano — `/plans/create`

**Endpoint:** `POST /plans`

#### Formulário
| Campo | Tipo | Regra |
|---|---|---|
| `name` | InputText | required |
| `description` | Textarea | opcional |
| `plan_type` | Dropdown | required: `individual`, `business` |
| `price` | InputNumber | required |
| `max_users` | InputNumber | default 1 |
| `is_multilang` | Checkbox | — |
| `feature_ids` | MultiSelect (features) | opcional |

#### 9.3.3 Editar Plano — `/plans/[id]/edit`

**Endpoint:** `PUT /plans/:id`

#### Formulário
| Campo | Tipo |
|---|---|
| `name` | InputText |
| `description` | Textarea |
| `price` | InputNumber |
| `max_users` | InputNumber |
| `is_multilang` | Checkbox |
| `is_active` | Checkbox |

#### 9.3.4 Gerenciar Features do Plano

**Add:** `POST /plans/:id/features` → `{ "feature_id": "uuid" }`
**Remove:** `DELETE /plans/:id/features/:feat_id`

- Na página de detalhe/edição do plano: lista de features com checkbox ou PickList
- Ao marcar/desmarcar, chamar add/remove imediatamente ou ao salvar

#### 9.3.5 Remover Plano

**Endpoint:** `DELETE /plans/:id`

- Dialog de confirmação
- **Atenção:** plano com tenants vinculados não deveria ser removido (validar UX)

---

### 9.4 Features — `/features`

**Permissão:** `manage_features`

#### 9.4.1 Listagem — `/features`

**Endpoint:** `GET /features`

#### Response
```json
{
  "data": [
    {
      "ID": "uuid",
      "Title": "Products",
      "Slug": "products",
      "Code": "prod",
      "Description": null,
      "IsActive": true,
      "CreatedAt": "...",
      "UpdatedAt": "..."
    }
  ]
}
```

#### Componentes
- **DataTable** com: Título, Slug, Code, Ativa (Badge), Descrição, Ações
- Botão "Nova Feature"
- Ações: Editar, Remover

#### 9.4.2 Criar Feature — `/features/create`

**Endpoint:** `POST /features`

#### Formulário
| Campo | Tipo | Regra |
|---|---|---|
| `title` | InputText | required |
| `slug` | InputText | required (auto-gerar a partir do título) |
| `code` | InputText | required (max 10 chars) |
| `description` | Textarea | opcional |
| `is_active` | Checkbox | default true |

#### Response `201`
Retorna a feature criada.

#### Erros
| Status | error |
|---|---|
| 409 | `"feature_already_exists"` — slug/code duplicado |

#### 9.4.3 Editar Feature — `/features/[id]/edit`

**Endpoint:** `PUT /features/:id`

#### Formulário
| Campo | Tipo |
|---|---|
| `title` | InputText |
| `description` | Textarea |
| `is_active` | Checkbox |

> `slug` e `code` NÃO são editáveis após criação.

#### 9.4.4 Remover Feature

**Endpoint:** `DELETE /features/:id`

- Dialog de confirmação
- **Atenção:** pode estar vinculada a planos

---

### 9.5 Promoções — `/promotions`

**Permissão:** `manage_billing`

#### 9.5.1 Listagem — `/promotions`

**Endpoint:** `GET /promotions`

#### Response
```json
{
  "data": [
    {
      "ID": "uuid",
      "Name": "Black Friday",
      "Description": "50% off por 3 meses",
      "DiscountType": "percent",
      "DiscountValue": 50,
      "DurationMonths": 3,
      "ValidFrom": "2024-11-01T...",
      "ValidUntil": "2024-11-30T...",
      "IsActive": true,
      "CreatedAt": "...",
      "UpdatedAt": "..."
    }
  ]
}
```

#### Componentes
- **DataTable** com: Nome, Tipo Desconto (Badge), Valor, Duração (meses), Válida de/até, Ativa (Badge), Ações
- Formatação: `percent` → "50%", `fixed` → "R$ 20,00"
- Botão "Nova Promoção"
- Ações: Editar, Desativar

#### 9.5.2 Criar Promoção — `/promotions/create`

**Endpoint:** `POST /promotions`

#### Formulário
| Campo | Tipo | Regra |
|---|---|---|
| `name` | InputText | required |
| `description` | Textarea | opcional |
| `discount_type` | Dropdown | required: `percent`, `fixed` |
| `discount_value` | InputNumber | required |
| `duration_months` | InputNumber | required |
| `valid_from` | Calendar (DatePicker) | opcional (default NOW) |
| `valid_until` | Calendar (DatePicker) | opcional |

#### 9.5.3 Editar Promoção — `/promotions/[id]/edit`

**Endpoint:** `PUT /promotions/:id`

#### Formulário
| Campo | Tipo |
|---|---|
| `name` | InputText |
| `description` | Textarea |
| `discount_type` | Dropdown |
| `discount_value` | InputNumber |
| `duration_months` | InputNumber |
| `valid_from` | Calendar |
| `valid_until` | Calendar |
| `is_active` | Checkbox |

#### 9.5.4 Desativar Promoção

**Endpoint:** `DELETE /promotions/:id`

- **NÃO** remove fisicamente → apenas desativa (`is_active = false`)
- Dialog de confirmação: "Desativar promoção?"

---

### 9.6 Sys Users (Administradores) — `/sys-users`

**Permissão:** `manage_sys_users`

#### 9.6.1 Listagem — `/sys-users`

**Endpoint:** `GET /sys-users?page=1&page_size=20`

#### Response
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "System Administrator",
      "email": "admin@saas.com",
      "status": "active",
      "created_at": "...",
      "updated_at": "..."
    }
  ],
  "total": 5,
  "page": 1,
  "page_size": 20
}
```

#### Componentes
- **DataTable** com: Nome, Email, Status (Badge), Data criação, Ações
- Paginação server-side
- Botão "Novo Administrador"
- Ações: Ver, Editar, Remover

#### 9.6.2 Criar Administrador — `/sys-users/create`

**Endpoint:** `POST /sys-users`

#### Formulário
| Campo | Tipo | Regra |
|---|---|---|
| `email` | InputText | required, email |
| `password` | Password | required, min 6 |
| `full_name` | InputText | opcional |
| `role_slug` | Dropdown (roles) | opcional |

#### Response `201`
Retorna o admin criado (sem hash_pass).

#### Erros
| Status | error |
|---|---|
| 409 | `"email_already_exists"` |

#### 9.6.3 Detalhe do Administrador — `/sys-users/[id]`

**Endpoint:** `GET /sys-users/:id`

#### Response
```json
{
  "id": "uuid",
  "email": "admin@saas.com",
  "name": "System Administrator",
  "status": "active",
  "profile": {
    "admin_user_id": "uuid",
    "full_name": "System Administrator",
    "title": "Platform Admin",
    "bio": null,
    "avatar_url": null,
    "social_links": {}
  },
  "roles": [
    { "id": 1, "title": "Super Admin", "slug": "super_admin", "description": null }
  ]
}
```

#### Componentes
- Card com dados do admin e perfil
- Lista de roles atribuídas com opção de remover
- Botão "Atribuir Role"

#### 9.6.4 Editar Administrador — `/sys-users/[id]/edit`

**Endpoint:** `PUT /sys-users/:id`

#### Formulário
| Campo | Tipo |
|---|---|
| `name` | InputText |
| `email` | InputText |
| `status` | Dropdown: `active`, `inactive`, `suspended` |

#### 9.6.5 Perfil do Administrador — `GET /sys-users/:id/profile`

**Endpoint:** `GET /sys-users/:id/profile`

#### Response
```json
{
  "admin_user_id": "uuid",
  "full_name": "System Administrator",
  "title": "Platform Admin",
  "bio": null,
  "avatar_url": null,
  "social_links": {},
  "created_at": "...",
  "updated_at": "..."
}
```

#### Editar Perfil — `PUT /sys-users/:id/profile`

| Campo | Tipo |
|---|---|
| `full_name` | InputText |
| `title` | InputText |
| `bio` | Textarea |
| `social_links` | Objeto dinâmico (KeyValue editor) |

#### 9.6.6 Atribuir Role — `POST /sys-users/:id/roles`

```json
{ "role_id": 2 }
```

- Dialog com Dropdown de roles disponíveis
- Após atribuir, atualizar lista de roles do admin

#### 9.6.7 Remover Role — `DELETE /sys-users/:id/roles/:role_id`

- Botão de remover ao lado de cada role atribuída
- Dialog de confirmação

#### 9.6.8 Remover Administrador — `DELETE /sys-users/:id`

- Soft delete
- Dialog de confirmação

---

### 9.7 Roles — `/roles`

**Permissão:** `manage_sys_users`

#### 9.7.1 Listagem — `/roles`

**Endpoint:** `GET /roles`

#### Response
```json
{
  "data": [
    {
      "id": 1,
      "title": "Super Admin",
      "slug": "super_admin",
      "description": null,
      "created_at": "...",
      "updated_at": "..."
    }
  ]
}
```

#### Componentes
- **DataTable** com: Título, Slug, Descrição, Ações
- Botão "Nova Role"
- Ações: Editar, Remover

#### 9.7.2 Criar Role — `/roles/create`

**Endpoint:** `POST /roles`

#### Formulário
| Campo | Tipo | Regra |
|---|---|---|
| `title` | InputText | required |
| `slug` | InputText | required (auto-gerar do título) |
| `description` | Textarea | opcional |

#### Response `201`
Retorna a role criada.

#### Erros
| Status | error |
|---|---|
| 409 | `"role_already_exists"` |

#### 9.7.3 Editar Role — `/roles/[id]/edit`

**Endpoint:** `PUT /roles/:id`

#### Formulário
| Campo | Tipo |
|---|---|
| `title` | InputText |
| `description` | Textarea |

> `slug` NÃO é editável após criação.

#### 9.7.4 Remover Role — `DELETE /roles/:id`

- Dialog de confirmação
- **Atenção:** roles atribuídas a admins terão o vínculo removido em cascata

---

### 9.8 Permissões — `/permissions` (somente listagem)

**Endpoint:** `GET /permissions`
**Permissão:** `manage_sys_users`

#### Response
```json
{
  "data": [
    { "id": 1, "title": "Manage Tenants", "slug": "manage_tenants", "description": null },
    { "id": 2, "title": "View Tenants", "slug": "view_tenants", "description": null }
  ]
}
```

> Permissões são **somente leitura** no frontend. São seeded no banco de dados.
> Pode ser exibido como tabela informativa na página de Roles ou em uma sub-aba.

---

### 9.9 Meu Perfil — `/settings/profile`

**Permissão:** nenhuma (qualquer admin autenticado)

#### 9.9.1 Ver Meu Perfil — `GET /sys-users/profile`

#### 9.9.2 Editar Meu Perfil — `PUT /sys-users/profile`

#### Formulário
| Campo | Tipo |
|---|---|
| `full_name` | InputText |
| `title` | InputText |
| `bio` | Textarea |
| `social_links` | KeyValue editor (ex.: { "github": "...", "linkedin": "..." }) |

#### 9.9.3 Alterar Senha — `PUT /auth/password`

Formulário separado na mesma página:
| Campo | Tipo | Regra |
|---|---|---|
| `current_password` | Password | required |
| `new_password` | Password | required, min 6 |
| Confirmação | Password | deve ser igual a `new_password` (validação client-side) |

---

## 10. Stores Pinia

### 10.1 `useAuthStore`

Descrito na seção 4.2.

### 10.2 `useTenantStore`

```typescript
interface TenantState {
  tenants: Tenant[]
  currentTenant: Tenant | null
  members: TenantMember[]
  planHistory: TenantPlanHistory[]
  total: number
  loading: boolean
}

// Actions
fetchTenants(page, pageSize): Promise<void>
fetchTenant(id): Promise<void>
createTenant(data: CreateTenantRequest): Promise<any>
updateTenant(id, data: UpdateTenantRequest): Promise<void>
deleteTenant(id): Promise<void>
updateStatus(id, status): Promise<void>
changePlan(id, data: ChangePlanRequest): Promise<void>
fetchMembers(id): Promise<void>
fetchPlanHistory(id): Promise<void>
```

### 10.3 `usePlanStore`

```typescript
interface PlanState {
  plans: Plan[]
  currentPlan: Plan | null
  loading: boolean
}

// Actions
fetchPlans(): Promise<void>
fetchPlan(id): Promise<void>
createPlan(data: CreatePlanRequest): Promise<Plan>
updatePlan(id, data: UpdatePlanRequest): Promise<void>
deletePlan(id): Promise<void>
addFeature(planId, featureId): Promise<void>
removeFeature(planId, featureId): Promise<void>
```

### 10.4 `useFeatureStore`

```typescript
interface FeatureState {
  features: Feature[]
  currentFeature: Feature | null
  loading: boolean
}

// Actions
fetchFeatures(): Promise<void>
fetchFeature(id): Promise<void>
createFeature(data: CreateFeatureRequest): Promise<Feature>
updateFeature(id, data: UpdateFeatureRequest): Promise<void>
deleteFeature(id): Promise<void>
```

### 10.5 `usePromotionStore`

```typescript
interface PromotionState {
  promotions: Promotion[]
  currentPromotion: Promotion | null
  loading: boolean
}

// Actions
fetchPromotions(): Promise<void>
fetchPromotion(id): Promise<void>
createPromotion(data: CreatePromotionRequest): Promise<Promotion>
updatePromotion(id, data: UpdatePromotionRequest): Promise<void>
deactivatePromotion(id): Promise<void>
```

### 10.6 `useSysUserStore`

```typescript
interface SysUserState {
  users: AdminUser[]
  currentUser: AdminUser | null
  total: number
  loading: boolean
}

// Actions
fetchUsers(page, pageSize): Promise<void>
fetchUser(id): Promise<void>
createUser(data: CreateAdminRequest): Promise<AdminUser>
updateUser(id, data: UpdateAdminRequest): Promise<void>
deleteUser(id): Promise<void>
fetchProfile(id): Promise<AdminProfile>
updateProfile(id, data: UpdateProfileRequest): Promise<void>
assignRole(userId, roleId): Promise<void>
removeRole(userId, roleId): Promise<void>
```

### 10.7 `useRoleStore`

```typescript
interface RoleState {
  roles: AdminRole[]
  currentRole: AdminRole | null
  permissions: AdminPermission[]
  loading: boolean
}

// Actions
fetchRoles(): Promise<void>
fetchRole(id): Promise<void>
createRole(data: CreateRoleRequest): Promise<AdminRole>
updateRole(id, data: UpdateRoleRequest): Promise<void>
deleteRole(id): Promise<void>
fetchPermissions(): Promise<void>
```

---

## 11. Composables

### 11.1 `usePermission`
Descrito na seção 6.3.

### 11.2 `useApiError`

```typescript
// composables/useApiError.ts
export function useApiError() {
  const toast = useToast()

  const handleError = (error: any) => {
    const data = error?.data || error?.response?._data
    if (!data) {
      toast.add({ severity: 'error', summary: 'Erro', detail: 'Erro desconhecido' })
      return
    }

    if (typeof data.error === 'string') {
      const messages: Record<string, string> = {
        permission_denied: 'Você não tem permissão para esta ação',
        invalid_credentials: 'Credenciais inválidas',
        account_inactive: 'Conta desativada',
        email_already_exists: 'Este email já está em uso',
        tenant_already_exists: 'Tenant com este subdomínio já existe',
        role_already_exists: 'Role com este slug já existe',
        feature_already_exists: 'Feature com este slug/code já existe',
        plan_not_found: 'Plano não encontrado',
        invalid_current_password: 'Senha atual incorreta',
      }
      toast.add({
        severity: 'error',
        summary: 'Erro',
        detail: messages[data.error] || data.error,
        life: 5000
      })
    } else if (typeof data.error === 'object') {
      // Erros de validação por campo
      Object.values(data.error).forEach((msg) => {
        toast.add({ severity: 'warn', summary: 'Validação', detail: msg as string, life: 5000 })
      })
    }
  }

  return { handleError }
}
```

### 11.3 `usePagination`

```typescript
// composables/usePagination.ts
export function usePagination(defaultPageSize = 20) {
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  const onPageChange = (event: { page: number; rows: number }) => {
    page.value = event.page + 1  // PrimeVue é 0-based
    pageSize.value = event.rows
  }

  return { page, pageSize, total, totalPages, onPageChange }
}
```

### 11.4 `useConfirmDialog`

```typescript
// composables/useConfirmDialog.ts
export function useConfirmDialog() {
  const confirm = useConfirm()

  const confirmDelete = (message: string, onAccept: () => void) => {
    confirm.require({
      message,
      header: 'Confirmação',
      icon: 'pi pi-exclamation-triangle',
      acceptClass: 'p-button-danger',
      acceptLabel: 'Sim, remover',
      rejectLabel: 'Cancelar',
      accept: onAccept
    })
  }

  const confirmAction = (message: string, onAccept: () => void) => {
    confirm.require({
      message,
      header: 'Confirmação',
      icon: 'pi pi-question-circle',
      acceptLabel: 'Confirmar',
      rejectLabel: 'Cancelar',
      accept: onAccept
    })
  }

  return { confirmDelete, confirmAction }
}
```

---

## 12. Referência Completa de API

### Auth

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| POST | `/auth/login` | Login admin | Pública |
| POST | `/auth/logout` | Logout (blacklist token) | Autenticado |
| GET | `/auth/me` | Dados do admin logado | Autenticado |
| PUT | `/auth/password` | Alterar senha | Autenticado |

### Sys Users

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| GET | `/sys-users` | Listar admins (paginado) | `manage_sys_users` |
| POST | `/sys-users` | Criar admin | `manage_sys_users` |
| GET | `/sys-users/profile` | Meu perfil | Autenticado |
| PUT | `/sys-users/profile` | Atualizar meu perfil | Autenticado |
| GET | `/sys-users/:id` | Detalhe do admin | `manage_sys_users` |
| PUT | `/sys-users/:id` | Atualizar admin | `manage_sys_users` |
| DELETE | `/sys-users/:id` | Remover admin (soft) | `manage_sys_users` |
| GET | `/sys-users/:id/profile` | Perfil de admin | `manage_sys_users` |
| PUT | `/sys-users/:id/profile` | Atualizar perfil de admin | `manage_sys_users` |
| POST | `/sys-users/:id/roles` | Atribuir role | `manage_sys_users` |
| DELETE | `/sys-users/:id/roles/:role_id` | Remover role | `manage_sys_users` |

### Roles

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| GET | `/roles` | Listar roles | Autenticado |
| POST | `/roles` | Criar role | Autenticado* |
| GET | `/roles/:id` | Detalhe da role | Autenticado |
| PUT | `/roles/:id` | Atualizar role | Autenticado* |
| DELETE | `/roles/:id` | Remover role | Autenticado* |

> \* Roles CRUD não tem verificação de permissão explícita no handler, mas a página deve ser protegida com `manage_sys_users`.

### Permissions

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| GET | `/permissions` | Listar permissões | Autenticado |

### Tenants

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| GET | `/tenants` | Listar tenants (paginado) | `view_tenants` |
| POST | `/tenants` | Criar tenant | `manage_tenants` |
| GET | `/tenants/:id` | Detalhe do tenant | `view_tenants` |
| PUT | `/tenants/:id` | Atualizar tenant | `manage_tenants` |
| DELETE | `/tenants/:id` | Remover tenant (soft) | `manage_tenants` |
| PUT | `/tenants/:id/status` | Alterar status | `manage_tenants` |
| PUT | `/tenants/:id/plan` | Alterar plano | `manage_plans` |
| GET | `/tenants/:id/plan-history` | Histórico de planos | `view_tenants` |
| GET | `/tenants/:id/members` | Membros do tenant | `view_tenants` |

### Plans

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| GET | `/plans` | Listar planos (com features) | Autenticado |
| POST | `/plans` | Criar plano | Autenticado* |
| GET | `/plans/:id` | Detalhe do plano | Autenticado |
| PUT | `/plans/:id` | Atualizar plano | Autenticado* |
| DELETE | `/plans/:id` | Remover plano | Autenticado* |
| POST | `/plans/:id/features` | Adicionar feature | Autenticado* |
| DELETE | `/plans/:id/features/:feat_id` | Remover feature | Autenticado* |

> \* Plans CRUD não tem verificação de permissão explícita no handler, mas a página deve ser protegida com `manage_plans`.

### Features

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| GET | `/features` | Listar features | Autenticado |
| POST | `/features` | Criar feature | Autenticado* |
| GET | `/features/:id` | Detalhe da feature | Autenticado |
| PUT | `/features/:id` | Atualizar feature | Autenticado* |
| DELETE | `/features/:id` | Remover feature | Autenticado* |

> \* Proteger a página com `manage_features`.

### Promotions

| Método | Endpoint | Descrição | Permissão |
|---|---|---|---|
| GET | `/promotions` | Listar promoções | Autenticado |
| POST | `/promotions` | Criar promoção | Autenticado* |
| GET | `/promotions/:id` | Detalhe da promoção | Autenticado |
| PUT | `/promotions/:id` | Atualizar promoção | Autenticado* |
| DELETE | `/promotions/:id` | Desativar promoção | Autenticado* |

> \* Proteger a página com `manage_billing`.

---

## 13. Estrutura de Pastas Sugerida

```
admin-frontend/
├── nuxt.config.ts
├── app.vue
├── layouts/
│   ├── auth.vue
│   └── admin.vue
├── middleware/
│   ├── auth.global.ts
│   └── permission.ts
├── pages/
│   ├── login.vue
│   ├── dashboard.vue
│   ├── tenants/
│   │   ├── index.vue               # Listagem
│   │   ├── create.vue              # Criar
│   │   └── [id]/
│   │       ├── index.vue           # Detalhe (abas: info, membros, histórico)
│   │       └── edit.vue            # Editar
│   ├── plans/
│   │   ├── index.vue               # Listagem
│   │   ├── create.vue              # Criar
│   │   └── [id]/
│   │       ├── index.vue           # Detalhe (com features)
│   │       └── edit.vue            # Editar
│   ├── features/
│   │   ├── index.vue               # Listagem
│   │   ├── create.vue              # Criar
│   │   └── [id]/
│   │       └── edit.vue            # Editar
│   ├── promotions/
│   │   ├── index.vue               # Listagem
│   │   ├── create.vue              # Criar
│   │   └── [id]/
│   │       └── edit.vue            # Editar
│   ├── sys-users/
│   │   ├── index.vue               # Listagem
│   │   ├── create.vue              # Criar
│   │   └── [id]/
│   │       ├── index.vue           # Detalhe (com roles)
│   │       └── edit.vue            # Editar
│   ├── roles/
│   │   ├── index.vue               # Listagem
│   │   ├── create.vue              # Criar
│   │   └── [id]/
│   │       └── edit.vue            # Editar
│   └── settings/
│       └── profile.vue             # Meu perfil + alterar senha
├── components/
│   ├── layout/
│   │   ├── AdminSidebar.vue
│   │   ├── AdminHeader.vue
│   │   └── AdminBreadcrumb.vue
│   ├── shared/
│   │   ├── StatusBadge.vue
│   │   ├── ConfirmDialog.vue
│   │   ├── EmptyState.vue
│   │   └── LoadingOverlay.vue
│   ├── tenants/
│   │   ├── TenantTable.vue
│   │   ├── TenantForm.vue
│   │   ├── TenantStatusDialog.vue
│   │   ├── TenantChangePlanDialog.vue
│   │   ├── TenantMembersTab.vue
│   │   └── TenantPlanHistoryTab.vue
│   ├── plans/
│   │   ├── PlanTable.vue
│   │   ├── PlanForm.vue
│   │   └── PlanFeaturesManager.vue
│   ├── features/
│   │   ├── FeatureTable.vue
│   │   └── FeatureForm.vue
│   ├── promotions/
│   │   ├── PromotionTable.vue
│   │   └── PromotionForm.vue
│   ├── sys-users/
│   │   ├── SysUserTable.vue
│   │   ├── SysUserForm.vue
│   │   ├── SysUserProfileForm.vue
│   │   └── SysUserRolesManager.vue
│   └── roles/
│       ├── RoleTable.vue
│       └── RoleForm.vue
├── composables/
│   ├── usePermission.ts
│   ├── useApiError.ts
│   ├── usePagination.ts
│   └── useConfirmDialog.ts
├── stores/
│   ├── useAuthStore.ts
│   ├── useTenantStore.ts
│   ├── usePlanStore.ts
│   ├── useFeatureStore.ts
│   ├── usePromotionStore.ts
│   ├── useSysUserStore.ts
│   └── useRoleStore.ts
├── services/
│   └── adminApi.ts
├── types/
│   ├── admin.ts
│   ├── tenant.ts
│   ├── plan.ts
│   ├── feature.ts
│   ├── promotion.ts
│   └── shared.ts
└── directives/
    └── can.ts                       # v-can directive
```

---

## 14. Componentes PrimeVue Utilizados

| Componente | Uso |
|---|---|
| `DataTable` + `Column` | Listagens de tenants, planos, features, promoções, admins, roles |
| `Paginator` | Paginação server-side (tenants, sys-users) |
| `InputText` | Campos de texto |
| `InputNumber` | Preços, max_users, discount_value |
| `Password` | Campos de senha |
| `Dropdown` | Selects (status, plan_type, billing_cycle, roles, discount_type) |
| `MultiSelect` | Seleção de features ao criar plano |
| `Checkbox` | Booleanos (is_company, is_active, is_multilang) |
| `Textarea` | Descrições, bio, reason |
| `Calendar` | Datas (valid_from, valid_until) |
| `Button` | Botões de ação |
| `Dialog` | Modais (confirmar exclusão, alterar status, atribuir role, alterar plano) |
| `ConfirmDialog` | Confirmações destrutivas |
| `Toast` | Notificações de sucesso/erro |
| `Badge` / `Tag` | Status badges, plan_type tags, feature tags |
| `TabView` + `TabPanel` | Abas no detalhe do tenant |
| `Card` | Cards no dashboard e detalhes |
| `Avatar` | Avatar do admin no header e membros |
| `Menu` / `TieredMenu` | Dropdown do header (perfil, logout) |
| `Sidebar` | Menu lateral colapsável |
| `Breadcrumb` | Navegação hierárquica |
| `Skeleton` | Loading states |
| `PickList` | Gerenciar features do plano (alternativa ao MultiSelect) |
| `ProgressSpinner` | Loading global |
| `Chip` | Tags de features nos planos |

---

## 15. Responsividade & UX

### Breakpoints
- **Desktop** (≥1024px): sidebar expandida + conteúdo
- **Tablet** (768px–1023px): sidebar colapsada (ícones), conteúdo full-width
- **Mobile** (<768px): sidebar overlay (hamburger menu), DataTables com scroll horizontal

### UX Guidelines
- Loading skeleton em todas as listagens durante fetch
- Empty states quando não há dados ("Nenhum tenant encontrado")
- Toast para todas as operações de sucesso/erro (duração 3-5s)
- Dialog de confirmação para todas as ações destrutivas (delete, desativar, alterar status)
- Breadcrumb em todas as páginas internas
- Botão "Voltar" nas páginas de detalhe/edição
- Formulários com validação client-side antes de enviar (PrimeVue + validação reativa)
- Auto-slug: ao digitar título, gerar slug automaticamente (substituir espaços por `_`, lowercase)

---

## 16. Checklist de Implementação

### Fase 1 — Fundação
- [ ] Setup Nuxt 3 + PrimeVue 4 (Aura) + Tailwind + Pinia + Iconify
- [ ] Configurar `nuxt.config.ts` com `ssr: false`
- [ ] Criar layout `auth` e `admin`
- [ ] Implementar `useAuthStore` (login, logout, fetchMe)
- [ ] Implementar middleware global de auth
- [ ] Implementar middleware de permissão
- [ ] Criar composable `usePermission`
- [ ] Criar diretiva `v-can`
- [ ] Configurar serviço API (`adminApi.ts`)
- [ ] Criar tipos TypeScript

### Fase 2 — Auth & Profile
- [ ] Página de Login
- [ ] Header com dropdown (perfil, alterar senha, logout)
- [ ] Página Settings/Profile (meu perfil + alterar senha)
- [ ] Sidebar com menu dinâmico por permissões

### Fase 3 — Tenants
- [ ] Listagem de tenants (paginação server-side)
- [ ] Criar tenant (formulário completo com owner opcional)
- [ ] Detalhe do tenant (3 abas: info, membros, histórico)
- [ ] Editar tenant
- [ ] Dialog alterar status
- [ ] Dialog alterar plano
- [ ] Remover tenant

### Fase 4 — Planos & Features
- [ ] Listagem de planos
- [ ] Criar plano (com seleção de features)
- [ ] Editar plano
- [ ] Gerenciar features do plano (add/remove)
- [ ] Remover plano
- [ ] Listagem de features
- [ ] Criar feature
- [ ] Editar feature
- [ ] Remover feature

### Fase 5 — Promoções
- [ ] Listagem de promoções
- [ ] Criar promoção
- [ ] Editar promoção
- [ ] Desativar promoção

### Fase 6 — Sys Users & Roles
- [ ] Listagem de administradores (paginação)
- [ ] Criar administrador
- [ ] Detalhe do administrador (com roles)
- [ ] Editar administrador
- [ ] Editar perfil de administrador
- [ ] Atribuir/remover roles
- [ ] Remover administrador
- [ ] Listagem de roles
- [ ] Criar role
- [ ] Editar role
- [ ] Remover role
- [ ] Listagem de permissões (read-only)

### Fase 7 — Dashboard & Polish
- [ ] Dashboard com cards de resumo
- [ ] Responsividade mobile/tablet
- [ ] Empty states
- [ ] Loading skeletons
- [ ] Breadcrumbs
- [ ] Tratamento global de erros 401

---

## Notas Técnicas

1. **Paginação:** Apenas `GET /tenants` e `GET /sys-users` são paginados server-side (query params `page` e `page_size`). Os demais endpoints (plans, features, promotions, roles) retornam listas completas — paginar client-side se necessário.

2. **Enums do banco de dados:**
   - `tenant_status`: `active`, `suspended`, `cancelled`
   - `user_status`: `active`, `inactive`, `suspended`
   - `billing_cycle`: `monthly`, `quarterly`, `semiannual`, `annual`
   - `plan_type`: `individual`, `business`
   - `discount_type`: `percent`, `fixed`

3. **Soft deletes:** Tenants e Sys Users usam soft delete (`deleted_at`). Promoções usam desativação (`is_active = false`). Planos, Features e Roles são deletados fisicamente.

4. **Criação de Tenant:** A criação inclui automaticamente: criação do tenant profile, criação do tenant_plan (com promoção opcional), cópia de roles globais para o tenant e, opcionalmente, criação do owner (user + profile + member com role owner).

5. **Formato de resposta especial:** Tenants na listagem retornam campos em PascalCase (Go struct serialization da tenantRow): `ID`, `Name`, `URLCode`, etc. Os demais endpoints que usam models definidos retornam em snake_case.

6. **Admin padrão:** `admin@saas.com` / `admin123` com role `super_admin`.
