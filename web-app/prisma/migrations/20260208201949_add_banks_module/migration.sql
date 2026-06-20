-- CreateTable
CREATE TABLE "bank_accounts" (
    "id" UUID NOT NULL,
    "company_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "bank_name" TEXT NOT NULL,
    "iban" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "type" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_movements" (
    "id" UUID NOT NULL,
    "company_id" UUID NOT NULL,
    "bank_account_id" UUID NOT NULL,
    "booking_date" TIMESTAMP(3) NOT NULL,
    "value_date" TIMESTAMP(3),
    "description" TEXT NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "counterparty_name" TEXT,
    "counterparty_iban" TEXT,
    "external_ref" TEXT,
    "status_check_contabilizado" BOOLEAN NOT NULL DEFAULT false,
    "status_check_inforcee_pagado" BOOLEAN NOT NULL DEFAULT false,
    "attachment_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "bank_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attachments" (
    "id" UUID NOT NULL,
    "company_id" UUID NOT NULL,
    "file_name" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "storage_path" TEXT NOT NULL,
    "uploaded_by_user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attachments_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_movements" ADD CONSTRAINT "bank_movements_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_movements" ADD CONSTRAINT "bank_movements_bank_account_id_fkey" FOREIGN KEY ("bank_account_id") REFERENCES "bank_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_movements" ADD CONSTRAINT "bank_movements_attachment_id_fkey" FOREIGN KEY ("attachment_id") REFERENCES "attachments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Enable RLS for new tables
ALTER TABLE "bank_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bank_accounts" FORCE ROW LEVEL SECURITY;

ALTER TABLE "bank_movements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bank_movements" FORCE ROW LEVEL SECURITY;

ALTER TABLE "attachments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "attachments" FORCE ROW LEVEL SECURITY;

-- bank_accounts Policies
DROP POLICY IF EXISTS bank_accounts_select ON "bank_accounts";
CREATE POLICY bank_accounts_select ON "bank_accounts" FOR SELECT USING ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS bank_accounts_insert ON "bank_accounts";
CREATE POLICY bank_accounts_insert ON "bank_accounts" FOR INSERT WITH CHECK ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS bank_accounts_update ON "bank_accounts";
CREATE POLICY bank_accounts_update ON "bank_accounts" FOR UPDATE USING ("company_id" = current_setting('app.company_id', true)::uuid) WITH CHECK ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS bank_accounts_delete ON "bank_accounts";
CREATE POLICY bank_accounts_delete ON "bank_accounts" FOR DELETE USING ("company_id" = current_setting('app.company_id', true)::uuid);

-- bank_movements Policies
DROP POLICY IF EXISTS bank_movements_select ON "bank_movements";
CREATE POLICY bank_movements_select ON "bank_movements" FOR SELECT USING ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS bank_movements_insert ON "bank_movements";
CREATE POLICY bank_movements_insert ON "bank_movements" FOR INSERT WITH CHECK ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS bank_movements_update ON "bank_movements";
CREATE POLICY bank_movements_update ON "bank_movements" FOR UPDATE USING ("company_id" = current_setting('app.company_id', true)::uuid) WITH CHECK ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS bank_movements_delete ON "bank_movements";
CREATE POLICY bank_movements_delete ON "bank_movements" FOR DELETE USING ("company_id" = current_setting('app.company_id', true)::uuid);

-- attachments Policies
DROP POLICY IF EXISTS attachments_select ON "attachments";
CREATE POLICY attachments_select ON "attachments" FOR SELECT USING ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS attachments_insert ON "attachments";
CREATE POLICY attachments_insert ON "attachments" FOR INSERT WITH CHECK ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS attachments_update ON "attachments";
CREATE POLICY attachments_update ON "attachments" FOR UPDATE USING ("company_id" = current_setting('app.company_id', true)::uuid) WITH CHECK ("company_id" = current_setting('app.company_id', true)::uuid);

DROP POLICY IF EXISTS attachments_delete ON "attachments";
CREATE POLICY attachments_delete ON "attachments" FOR DELETE USING ("company_id" = current_setting('app.company_id', true)::uuid);
