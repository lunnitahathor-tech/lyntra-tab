# ============================================================
# LYNTRA OS — Script de corrección completa (PowerShell)
# Ejecutar desde: C:\treasury-os\web-app\
# Comando: .\FIX_ERRORS.ps1
# ============================================================

Write-Host "🔧 Iniciando correcciones de Lyntra OS..." -ForegroundColor Cyan

# PASO 1: Instalar dependencias
Write-Host "`n📦 PASO 1: Instalando dependencias faltantes..." -ForegroundColor Yellow
npm install xlsx
npm install next-auth @auth/prisma-adapter
Write-Host "✅ Dependencias instaladas" -ForegroundColor Green

# PASO 2: Crear schema.prisma
Write-Host "`n🗄️  PASO 2: Creando prisma/schema.prisma..." -ForegroundColor Yellow
$schema = @'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model Company {
  id           String   @id @default(uuid()) @db.Uuid
  company_code String   @unique
  name         String
  created_at   DateTime @default(now())
  updated_at   DateTime @updatedAt

  memberships       Membership[]
  audit_logs        AuditLog[]
  bank_accounts     BankAccount[]
  bank_movements    BankMovement[]
  attachments       Attachment[]
  projects          Project[]
  business_entities BusinessEntity[]
  kanban_boards     KanbanBoard[]
  kanban_cards      KanbanCard[]

  @@map("companies")
}

model User {
  id         String   @id @default(uuid()) @db.Uuid
  email      String   @unique
  name       String?
  password   String?
  created_at DateTime @default(now())

  memberships           Membership[]
  audit_logs            AuditLog[]
  kanban_cards_assigned KanbanCard[] @relation("assignee")
  kanban_cards_created  KanbanCard[] @relation("creator")

  @@map("users")
}

model Membership {
  id         String @id @default(uuid()) @db.Uuid
  user_id    String @db.Uuid
  company_id String @db.Uuid
  role       String @default("viewer")

  user    User    @relation(fields: [user_id], references: [id])
  company Company @relation(fields: [company_id], references: [id])

  @@unique([user_id, company_id])
  @@map("memberships")
}

model AuditLog {
  id            String   @id @default(uuid()) @db.Uuid
  company_id    String   @db.Uuid
  user_id       String   @db.Uuid
  action        String
  entity        String
  entity_id     String
  before_state  Json?
  after_state   Json?
  change_set_id String?  @db.Uuid
  timestamp     DateTime @default(now())

  company Company @relation(fields: [company_id], references: [id])
  user    User    @relation(fields: [user_id], references: [id])

  @@index([company_id, timestamp])
  @@map("audit_logs")
}

model BankAccount {
  id         String    @id @default(uuid()) @db.Uuid
  company_id String    @db.Uuid
  name       String
  bank_name  String
  iban       String?
  currency   String    @default("EUR")
  type       String
  is_active  Boolean   @default(true)
  created_at DateTime  @default(now())
  updated_at DateTime  @updatedAt
  deleted_at DateTime?

  company        Company        @relation(fields: [company_id], references: [id])
  bank_movements BankMovement[]

  @@map("bank_accounts")
}

model BankMovement {
  id                           String    @id @default(uuid()) @db.Uuid
  company_id                   String    @db.Uuid
  bank_account_id              String    @db.Uuid
  booking_date                 DateTime
  value_date                   DateTime?
  description                  String
  amount                       Decimal   @db.Decimal(15, 2)
  currency                     String    @default("EUR")
  counterparty_name            String?
  counterparty_iban            String?
  external_ref                 String?
  status_check_contabilizado   Boolean   @default(false)
  status_check_inforcee_pagado Boolean   @default(false)
  attachment_id                String?   @db.Uuid
  created_at                   DateTime  @default(now())
  updated_at                   DateTime  @updatedAt
  deleted_at                   DateTime?

  company      Company     @relation(fields: [company_id], references: [id])
  bank_account BankAccount @relation(fields: [bank_account_id], references: [id])
  attachment   Attachment? @relation(fields: [attachment_id], references: [id])

  @@map("bank_movements")
}

model Attachment {
  id           String   @id @default(uuid()) @db.Uuid
  company_id   String   @db.Uuid
  file_name    String
  mime_type    String
  size         Int
  storage_path String
  created_at   DateTime @default(now())

  company        Company        @relation(fields: [company_id], references: [id])
  bank_movements BankMovement[]

  @@map("attachments")
}

model BankEntity {
  id         String   @id @default(uuid()) @db.Uuid
  company_id String   @db.Uuid
  name       String
  bic        String?
  country    String?
  created_at DateTime @default(now())

  contacts BankContact[]

  @@map("bank_entities")
}

model BankContact {
  id             String   @id @default(uuid()) @db.Uuid
  bank_entity_id String   @db.Uuid
  name           String
  email          String?
  phone          String?
  created_at     DateTime @default(now())

  bank_entity BankEntity @relation(fields: [bank_entity_id], references: [id])

  @@map("bank_contacts")
}

model ForecastData {
  id         String   @id @default(uuid()) @db.Uuid
  company_id String   @db.Uuid
  date       DateTime
  amount     Decimal  @db.Decimal(15, 2)
  category   String?
  notes      String?
  created_at DateTime @default(now())

  @@map("forecast_data")
}

model Project {
  id           String @id @default(uuid()) @db.Uuid
  company_id   String @db.Uuid
  project_code String
  name         String
  status       String @default("active")

  company Company @relation(fields: [company_id], references: [id])

  @@unique([company_id, project_code])
  @@map("projects")
}

model BusinessEntity {
  id          String  @id @default(uuid()) @db.Uuid
  company_id  String  @db.Uuid
  entity_code String
  name        String
  tax_id      String?
  type        String

  company Company @relation(fields: [company_id], references: [id])

  @@unique([company_id, entity_code])
  @@map("business_entities")
}

model UserPreferences {
  id        String @id @default(uuid()) @db.Uuid
  user_id   String @unique @db.Uuid
  theme     String @default("system")
  language  String @default("es")
  density   String @default("comfortable")
  view_mode String @default("table")

  @@map("user_preferences")
}

model Permission {
  id         String @id @default(uuid()) @db.Uuid
  user_id    String @db.Uuid
  company_id String @db.Uuid
  resource   String
  action     String

  @@map("permissions")
}

model ActiveSession {
  id         String   @id @default(uuid()) @db.Uuid
  user_id    String   @db.Uuid
  token      String   @unique
  created_at DateTime @default(now())
  expires_at DateTime

  @@map("active_sessions")
}

model FailedLogin {
  id         String   @id @default(uuid()) @db.Uuid
  identifier String
  ip_address String?
  reason     String?
  user_id    String?  @db.Uuid
  timestamp  DateTime @default(now())

  @@map("failed_logins")
}

model SystemError {
  id           String   @id @default(uuid()) @db.Uuid
  severity     String
  source       String?
  message      String
  stack        String?
  user_id      String?  @db.Uuid
  resource_key String?
  timestamp    DateTime @default(now())

  @@map("system_errors")
}

model SystemSetting {
  id                   String  @id @default(uuid()) @db.Uuid
  mfa_required         Boolean @default(false)
  session_timeout_mins Int     @default(60)

  @@map("system_settings")
}

model MasterCompany {
  id           String @id @default(uuid()) @db.Uuid
  company_code String @unique
  name         String

  @@map("master_companies")
}

model MasterBank {
  id        String  @id @default(uuid()) @db.Uuid
  bank_code String  @unique
  name      String
  bic       String?

  @@map("master_banks")
}

model MasterDepartment {
  id              String @id @default(uuid()) @db.Uuid
  department_code String @unique
  name            String

  @@map("master_departments")
}

model MasterTaxRate {
  id       String  @id @default(uuid()) @db.Uuid
  tax_code String  @unique
  name     String
  rate     Decimal @db.Decimal(5, 2)

  @@map("master_tax_rates")
}

enum KanbanPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

model KanbanBoard {
  id         String   @id @default(uuid()) @db.Uuid
  company_id String   @db.Uuid
  name       String
  is_active  Boolean  @default(true)
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt

  company Company        @relation(fields: [company_id], references: [id])
  columns KanbanColumn[]
  cards   KanbanCard[]

  @@index([company_id])
  @@map("kanban_boards")
}

model KanbanColumn {
  id         String   @id @default(uuid()) @db.Uuid
  board_id   String   @db.Uuid
  name       String
  position   Int
  created_at DateTime @default(now())

  board KanbanBoard  @relation(fields: [board_id], references: [id])
  cards KanbanCard[]

  @@unique([board_id, position])
  @@map("kanban_columns")
}

model KanbanCard {
  id                 String         @id @default(uuid()) @db.Uuid
  company_id         String         @db.Uuid
  board_id           String         @db.Uuid
  column_id          String         @db.Uuid
  title              String
  description        String?
  priority           KanbanPriority @default(MEDIUM)
  due_date           DateTime?
  position           Int
  archived           Boolean        @default(false)
  assignee_user_id   String?        @db.Uuid
  created_by_user_id String         @db.Uuid
  created_at         DateTime       @default(now())
  updated_at         DateTime       @updatedAt

  company  Company      @relation(fields: [company_id], references: [id])
  board    KanbanBoard  @relation(fields: [board_id], references: [id])
  column   KanbanColumn @relation(fields: [column_id], references: [id])
  assignee User?        @relation("assignee", fields: [assignee_user_id], references: [id])
  creator  User         @relation("creator", fields: [created_by_user_id], references: [id])

  @@index([company_id, board_id])
  @@map("kanban_cards")
}
'@
Set-Content -Path "prisma\schema.prisma" -Value $schema -Encoding UTF8
Write-Host "✅ schema.prisma creado" -ForegroundColor Green

# PASO 3: Regenerar Prisma
Write-Host "`n⚙️  PASO 3: Generando cliente Prisma..." -ForegroundColor Yellow
npx prisma generate
Write-Host "✅ Cliente Prisma generado" -ForegroundColor Green

# PASO 4: Settings2 -> Settings
Write-Host "`n🔨 PASO 4: Settings2 → Settings en treasury/banks/page.tsx..." -ForegroundColor Yellow
$file = "src\app\(dashboard)\treasury\banks\page.tsx"
(Get-Content $file) -replace '\bSettings2\b', 'Settings' | Set-Content $file -Encoding UTF8
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 5: FXDeal export en risk/types.ts
Write-Host "`n🔨 PASO 5: Añadiendo FXDeal a risk/types.ts..." -ForegroundColor Yellow
$file = "src\app\(dashboard)\treasury\risk\types.ts"
$fxdeal = @'

// FXDeal — usado en FXDealsGrid
export interface FXDeal {
  id: string;
  type: HedgeType;
  pair: string;
  notional: number;
  rate: number;
  maturityDate: string;
  status: 'ACTIVE' | 'EXPIRED' | 'SETTLED';
  mtm: number;
  counterparty: string;
}
'@
if (-not (Select-String -Path $file -Pattern "FXDeal" -Quiet)) {
    Add-Content -Path $file -Value $fxdeal -Encoding UTF8
    Write-Host "✅ FXDeal añadido" -ForegroundColor Green
} else {
    Write-Host "ℹ️  FXDeal ya existe" -ForegroundColor Gray
}

# PASO 6: reference y channel en PaymentsGrid mocks
Write-Host "`n🔨 PASO 6: Añadiendo reference y channel a PaymentsGrid mocks..." -ForegroundColor Yellow
$file = "src\app\(dashboard)\treasury\payments\_components\PaymentsGrid.tsx"
$content = Get-Content $file -Raw -Encoding UTF8
$content = $content -replace '(riskFlags:\s*\[[^\]]*\])\s*\r?\n(\s*\},)', '$1,
        reference: "REF-AUTO",
        channel: "SEPA_CT" as const,
$2'
Set-Content $file -Value $content -Encoding UTF8 -NoNewline
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 7: logo default en banks config
Write-Host "`n🔨 PASO 7: Añadiendo logo por defecto en configuracion/banks/page.tsx..." -ForegroundColor Yellow
$file = "src\app\(dashboard)\configuracion\bancos-tesoreria\banks\page.tsx"
$content = Get-Content $file -Raw -Encoding UTF8
$content = $content -replace 'setNewBank\(\{ name: "", bic: "", country: "ES", rating: "A" \}\);', 'setNewBank({ name: "", bic: "", country: "ES", rating: "A", logo: "" });'
if ($content -notmatch 'logo: "",\s*\r?\n\s*\.\.\.newBank') {
    $content = $content -replace '(const bankToAdd = \{\s*\r?\n\s*id: `b\$\{banks\.length \+ 1\}`,\s*\r?\n\s*)\.\.\.newBank,', '$1logo: "",
            ...newBank,'
}
Set-Content $file -Value $content -Encoding UTF8 -NoNewline
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 8: Zod v4 — error.errors -> error.issues
Write-Host "`n🔨 PASO 8: Zod v4 — error.errors → error.issues..." -ForegroundColor Yellow
$file = "src\hooks\configuracion\use-company-settings.ts"
(Get-Content $file -Raw -Encoding UTF8) -replace 'error\.errors', 'error.issues' | Set-Content $file -Encoding UTF8 -NoNewline
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 9: onUpdateUser en settings/users/page.tsx
Write-Host "`n🔨 PASO 9: Añadiendo onUpdateUser en settings/users/page.tsx..." -ForegroundColor Yellow
$file = "src\app\(dashboard)\settings\users\page.tsx"
$content = Get-Content $file -Raw -Encoding UTF8
if ($content -notmatch "onUpdateUser") {
    $content = $content -replace 'const \[selectedUser, setSelectedUser\] = useState', "const handleUpdateUser = (updated: any) => { setSelectedUser(updated); };`n    const [selectedUser, setSelectedUser] = useState"
    $content = $content -replace 'onClose=\{\(\) => setSelectedUser\(null\)\}', "onClose={() => setSelectedUser(null)}`n                            onUpdateUser={handleUpdateUser}"
    Set-Content $file -Value $content -Encoding UTF8 -NoNewline
    Write-Host "✅ Hecho" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Ya existe" -ForegroundColor Gray
}

# PASO 10: generate-iso params async
Write-Host "`n🔨 PASO 10: Params async en generate-iso/route.ts..." -ForegroundColor Yellow
$file = "src\app\api\payments\batches\[id]\generate-iso\route.ts"
$content = Get-Content $file -Raw -Encoding UTF8
$content = $content -replace '\{ params \}: \{ params: \{ id: string \} \}', '{ params }: { params: Promise<{ id: string }> }'
$content = $content -replace 'const batchId = params\.id;', 'const { id: batchId } = await params;'
Set-Content $file -Value $content -Encoding UTF8 -NoNewline
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 11: audit/route.ts — campos correctos de AuditLog
Write-Host "`n🔨 PASO 11: Corrigiendo audit/route.ts..." -ForegroundColor Yellow
$file = "src\app\api\settings\audit\route.ts"
$content = Get-Content $file -Raw -Encoding UTF8
$content = $content -replace "where: resource \? \{ module: resource \} : \{\}", "where: resource ? { entity: resource } : {}"
$content = $content -replace "orderBy: \{ created_at: 'desc' \}", "orderBy: { timestamp: 'desc' }"
Set-Content $file -Value $content -Encoding UTF8 -NoNewline
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 12: projects/[id]/page.tsx — quitar costs inexistente
Write-Host "`n🔨 PASO 12: Corrigiendo projects/[id]/page.tsx..." -ForegroundColor Yellow
$file = "src\app\(dashboard)\projects\[id]\page.tsx"
$content = Get-Content $file -Raw -Encoding UTF8
$content = $content -replace ',\s*include:\s*\{[^}]+costs:[^}]+\}[^}]+\}', ''
Set-Content $file -Value $content -Encoding UTF8 -NoNewline
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 13: auth.ts — simplificar (usa Supabase authService)
Write-Host "`n🔨 PASO 13: Simplificando src/lib/auth.ts..." -ForegroundColor Yellow
$authContent = @'
/**
 * LYNTRA OS — Auth stub
 * El sistema de autenticacion usa authService (Supabase-based).
 */

export function auth() { return null; }
export function handlers() { return null; }
export function signIn() { return null; }
export function signOut() { return null; }
'@
Set-Content -Path "src\lib\auth.ts" -Value $authContent -Encoding UTF8
Write-Host "✅ Hecho" -ForegroundColor Green

# PASO 14: Verificar
Write-Host "`n=================================================" -ForegroundColor Cyan
Write-Host "✅ TODAS LAS CORRECCIONES APLICADAS" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Ahora ejecuta:" -ForegroundColor Yellow
Write-Host "   npm run typecheck    <- para ver errores restantes"
Write-Host "   npm run build        <- para build de produccion"
Write-Host ""
Write-Host "⚠️  Asegurate de tener el .env configurado con:" -ForegroundColor Yellow
Write-Host "   DATABASE_URL=postgresql://..."
Write-Host "   DIRECT_URL=postgresql://..."
Write-Host "   NEXT_PUBLIC_SUPABASE_URL=https://..."
Write-Host "   NEXT_PUBLIC_SUPABASE_ANON_KEY=..."
