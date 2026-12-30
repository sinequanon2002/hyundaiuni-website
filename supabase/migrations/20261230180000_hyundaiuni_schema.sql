-- HyundaiUnI schema migration into central agency Supabase DB (pglixwciwmixsdqoxxrx)
-- Additive-only: creates schema hyundaiuni with all 12 tables, constraints, indexes, functions, triggers, RLS policies,
-- storage bucket policies (prefixed hyundaiuni-*), grants, and registers hyundaiuni in ilgam.projects.

CREATE SCHEMA IF NOT EXISTS hyundaiuni;

-- Sequences
CREATE SEQUENCE IF NOT EXISTS hyundaiuni.checklist_leads_id_seq
  AS bigint START WITH 1 INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 NO CYCLE;

CREATE TABLE IF NOT EXISTS hyundaiuni.profiles (
  id uuid NOT NULL,
  email text NOT NULL,
  full_name text,
  role text DEFAULT 'customer'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  company_name text,
  department text,
  phone text,
  CONSTRAINT profiles_role_check CHECK ((role = ANY (ARRAY['customer'::text, 'sales_rep'::text, 'sales_manager'::text, 'dispatcher'::text, 'accountant'::text, 'admin'::text, 'super_admin'::text]))),
  CONSTRAINT profiles_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.inquiries (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  company_name text NOT NULL,
  contact_name text NOT NULL,
  phone text NOT NULL,
  email text,
  region_sido text,
  region_sigungu text,
  waste_types text[] NOT NULL,
  quantity text,
  unit text,
  frequency text,
  message text,
  agreement boolean DEFAULT true NOT NULL,
  status text DEFAULT 'pending'::text,
  department text,
  address text,
  address_detail text,
  marketing_consent boolean DEFAULT false,
  photo_urls text[],
  notes text,
  updated_at timestamp with time zone,
  collection_date text,
  notification_method text DEFAULT 'sms'::text NOT NULL,
  user_id uuid,
  assigned_to uuid,
  CONSTRAINT inquiries_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'reviewing'::text, 'quoted'::text, 'completed'::text, 'cancelled'::text]))),
  CONSTRAINT inquiries_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.inquiry_activities (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  inquiry_id uuid NOT NULL,
  actor_id uuid,
  actor_name text,
  action_type text NOT NULL,
  from_status text,
  to_status text,
  note text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT inquiry_activities_action_type_check CHECK ((action_type = ANY (ARRAY['status_change'::text, 'assigned'::text, 'note_added'::text]))),
  CONSTRAINT inquiry_activities_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.quotations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  quote_number text NOT NULL,
  inquiry_id uuid NOT NULL,
  created_by uuid,
  created_by_name text,
  status text DEFAULT 'draft'::text NOT NULL,
  company_name text NOT NULL,
  contact_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text,
  items jsonb DEFAULT '[]'::jsonb NOT NULL,
  subtotal integer DEFAULT 0 NOT NULL,
  tax integer DEFAULT 0 NOT NULL,
  total integer DEFAULT 0 NOT NULL,
  valid_until date,
  collection_date date,
  notes text,
  pdf_url text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT quotations_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'sent'::text, 'accepted'::text, 'rejected'::text, 'expired'::text]))),
  CONSTRAINT quotations_pkey PRIMARY KEY (id),
  CONSTRAINT quotations_quote_number_key UNIQUE (quote_number)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.customers (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  company_name text NOT NULL,
  business_number text,
  ceo_name text,
  contact_name text,
  contact_phone text,
  contact_email text,
  address text,
  waste_types text[] DEFAULT '{}'::text[] NOT NULL,
  contract_prices jsonb DEFAULT '{}'::jsonb NOT NULL,
  notes text,
  source_inquiry_id uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT customers_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.dispatches (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  dispatch_number text NOT NULL,
  customer_id uuid,
  inquiry_id uuid,
  quotation_id uuid,
  assigned_to uuid,
  assigned_name text,
  status text DEFAULT 'pending'::text NOT NULL,
  scheduled_date date,
  actual_date date,
  collection_address text,
  waste_items jsonb DEFAULT '[]'::jsonb NOT NULL,
  subtotal integer DEFAULT 0 NOT NULL,
  tax integer DEFAULT 0 NOT NULL,
  total integer DEFAULT 0 NOT NULL,
  notes text,
  created_by uuid,
  created_by_name text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT dispatches_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'scheduled'::text, 'in_transit'::text, 'completed'::text, 'cancelled'::text]))),
  CONSTRAINT dispatches_pkey PRIMARY KEY (id),
  CONSTRAINT dispatches_dispatch_number_key UNIQUE (dispatch_number)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.invoices (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  invoice_number text NOT NULL,
  dispatch_id uuid,
  customer_id uuid,
  status text DEFAULT 'pending'::text NOT NULL,
  subtotal integer DEFAULT 0 NOT NULL,
  tax integer DEFAULT 0 NOT NULL,
  total integer DEFAULT 0 NOT NULL,
  issued_at date,
  due_date date,
  notes text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT invoices_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'issued'::text, 'paid'::text, 'cancelled'::text]))),
  CONSTRAINT invoices_pkey PRIMARY KEY (id),
  CONSTRAINT invoices_invoice_number_key UNIQUE (invoice_number)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.notices (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone,
  title text NOT NULL,
  content text NOT NULL,
  category text DEFAULT '공지'::text NOT NULL,
  is_pinned boolean DEFAULT false NOT NULL,
  views integer DEFAULT 0 NOT NULL,
  author_id uuid,
  author_name text,
  post_type text DEFAULT 'notice'::text NOT NULL,
  excerpt text,
  thumbnail_url text,
  tags text[] DEFAULT '{}'::text[] NOT NULL,
  CONSTRAINT notices_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.site_settings (
  key text NOT NULL,
  value jsonb NOT NULL,
  updated_at timestamp with time zone,
  updated_by uuid,
  CONSTRAINT site_settings_pkey PRIMARY KEY (key)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.portfolio_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone,
  title text NOT NULL,
  description text,
  image_url text NOT NULL,
  category text NOT NULL,
  region text NOT NULL,
  work_date date NOT NULL,
  author_id uuid,
  author_name text,
  CONSTRAINT portfolio_items_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.brochure_requests (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  company_name text NOT NULL,
  phone text NOT NULL,
  agreement boolean DEFAULT false NOT NULL,
  marketing_consent boolean DEFAULT false NOT NULL,
  status text DEFAULT 'pending'::text NOT NULL,
  approved_at timestamp with time zone,
  notes text,
  CONSTRAINT brochure_requests_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text]))),
  CONSTRAINT brochure_requests_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hyundaiuni.checklist_leads (
  id bigint DEFAULT nextval('hyundaiuni.checklist_leads_id_seq'::regclass) NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  phone text NOT NULL,
  company_name text,
  CONSTRAINT checklist_leads_pkey PRIMARY KEY (id)
);

ALTER SEQUENCE hyundaiuni.checklist_leads_id_seq OWNED BY hyundaiuni.checklist_leads.id;

-- Foreign key constraints
DO $$ BEGIN
  ALTER TABLE hyundaiuni.customers ADD CONSTRAINT customers_source_inquiry_id_fkey FOREIGN KEY (source_inquiry_id) REFERENCES hyundaiuni.inquiries(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.dispatches ADD CONSTRAINT dispatches_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES hyundaiuni.profiles(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.dispatches ADD CONSTRAINT dispatches_created_by_fkey FOREIGN KEY (created_by) REFERENCES hyundaiuni.profiles(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.dispatches ADD CONSTRAINT dispatches_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES hyundaiuni.customers(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.dispatches ADD CONSTRAINT dispatches_inquiry_id_fkey FOREIGN KEY (inquiry_id) REFERENCES hyundaiuni.inquiries(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.dispatches ADD CONSTRAINT dispatches_quotation_id_fkey FOREIGN KEY (quotation_id) REFERENCES hyundaiuni.quotations(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.inquiries ADD CONSTRAINT inquiries_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES hyundaiuni.profiles(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.inquiries ADD CONSTRAINT inquiries_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.inquiry_activities ADD CONSTRAINT inquiry_activities_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES hyundaiuni.profiles(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.inquiry_activities ADD CONSTRAINT inquiry_activities_inquiry_id_fkey FOREIGN KEY (inquiry_id) REFERENCES hyundaiuni.inquiries(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.invoices ADD CONSTRAINT invoices_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES hyundaiuni.customers(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.invoices ADD CONSTRAINT invoices_dispatch_id_fkey FOREIGN KEY (dispatch_id) REFERENCES hyundaiuni.dispatches(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.notices ADD CONSTRAINT notices_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.portfolio_items ADD CONSTRAINT portfolio_items_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.profiles ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.quotations ADD CONSTRAINT quotations_created_by_fkey FOREIGN KEY (created_by) REFERENCES hyundaiuni.profiles(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.quotations ADD CONSTRAINT quotations_inquiry_id_fkey FOREIGN KEY (inquiry_id) REFERENCES hyundaiuni.inquiries(id) ON DELETE RESTRICT;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE hyundaiuni.site_settings ADD CONSTRAINT site_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_customers_business_number ON hyundaiuni.customers USING btree (business_number);
CREATE INDEX IF NOT EXISTS idx_customers_company_name ON hyundaiuni.customers USING btree (company_name);
CREATE INDEX IF NOT EXISTS idx_dispatches_created_at ON hyundaiuni.dispatches USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dispatches_customer_id ON hyundaiuni.dispatches USING btree (customer_id);
CREATE INDEX IF NOT EXISTS idx_dispatches_scheduled ON hyundaiuni.dispatches USING btree (scheduled_date DESC);
CREATE INDEX IF NOT EXISTS idx_dispatches_status ON hyundaiuni.dispatches USING btree (status);
CREATE INDEX IF NOT EXISTS idx_inquiries_assigned_to ON hyundaiuni.inquiries USING btree (assigned_to);
CREATE INDEX IF NOT EXISTS idx_inquiries_user_id ON hyundaiuni.inquiries USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_inquiry_activities_created_at ON hyundaiuni.inquiry_activities USING btree (inquiry_id, created_at);
CREATE INDEX IF NOT EXISTS idx_inquiry_activities_inquiry_id ON hyundaiuni.inquiry_activities USING btree (inquiry_id);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON hyundaiuni.invoices USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_customer_id ON hyundaiuni.invoices USING btree (customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_dispatch_id ON hyundaiuni.invoices USING btree (dispatch_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON hyundaiuni.invoices USING btree (status);
CREATE INDEX IF NOT EXISTS idx_notices_post_type ON hyundaiuni.notices USING btree (post_type);
CREATE INDEX IF NOT EXISTS idx_notices_post_type_created ON hyundaiuni.notices USING btree (post_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotations_created_at ON hyundaiuni.quotations USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotations_inquiry_id ON hyundaiuni.quotations USING btree (inquiry_id);
CREATE INDEX IF NOT EXISTS idx_quotations_status ON hyundaiuni.quotations USING btree (status);

-- Functions (in hyundaiuni schema)
CREATE OR REPLACE FUNCTION hyundaiuni.auto_create_invoice_on_dispatch_complete()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
DECLARE
  inv_number TEXT;
BEGIN
  -- completed로 변경될 때만 실행
  IF NEW.status = 'completed' AND OLD.status <> 'completed' THEN
    -- 이미 세금계산서가 있으면 건너뜀
    IF NOT EXISTS (SELECT 1 FROM invoices WHERE dispatch_id = NEW.id) THEN
      inv_number := generate_invoice_number();
      INSERT INTO invoices (invoice_number, dispatch_id, customer_id, status, subtotal, tax, total)
      VALUES (inv_number, NEW.id, NEW.customer_id, 'pending', NEW.subtotal, NEW.tax, NEW.total);
    END IF;
  END IF;
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.generate_dispatch_number()
 RETURNS text
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
DECLARE
  year_str TEXT;
  seq_num  INTEGER;
BEGIN
  year_str := TO_CHAR(NOW() AT TIME ZONE 'Asia/Seoul', 'YYYY');
  SELECT COALESCE(MAX(CAST(SUBSTRING(dispatch_number FROM 9) AS INTEGER)), 0) + 1
  INTO seq_num
  FROM dispatches
  WHERE dispatch_number LIKE 'DP-' || year_str || '-%';
  RETURN 'DP-' || year_str || '-' || LPAD(seq_num::TEXT, 4, '0');
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.generate_invoice_number()
 RETURNS text
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
DECLARE
  year_str TEXT;
  seq_num  INTEGER;
BEGIN
  year_str := TO_CHAR(NOW() AT TIME ZONE 'Asia/Seoul', 'YYYY');
  SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 10) AS INTEGER)), 0) + 1
  INTO seq_num
  FROM invoices
  WHERE invoice_number LIKE 'INV-' || year_str || '-%';
  RETURN 'INV-' || year_str || '-' || LPAD(seq_num::TEXT, 4, '0');
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.generate_quote_number()
 RETURNS text
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
DECLARE
  year_str TEXT;
  seq_num  INTEGER;
BEGIN
  year_str := TO_CHAR(NOW() AT TIME ZONE 'Asia/Seoul', 'YYYY');
  SELECT COALESCE(MAX(CAST(SUBSTRING(quote_number FROM 9) AS INTEGER)), 0) + 1
  INTO seq_num
  FROM quotations
  WHERE quote_number LIKE 'QT-' || year_str || '-%';
  RETURN 'QT-' || year_str || '-' || LPAD(seq_num::TEXT, 4, '0');
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  IF COALESCE(NEW.raw_app_meta_data->>'project', NEW.raw_user_meta_data->>'app_project', '') = 'hyundaiuni' THEN
    INSERT INTO hyundaiuni.profiles (id, email, full_name)
    VALUES (
      NEW.id,
      NEW.email,
      NEW.raw_user_meta_data->>'full_name'
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION hyundaiuni.increment_notice_views(notice_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  UPDATE notices SET views = views + 1 WHERE id = notice_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.set_notices_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.set_portfolio_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.set_site_settings_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.update_inquiry_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION hyundaiuni.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
SET search_path TO 'hyundaiuni', 'pg_temp'
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$
;

-- Guard public.handle_new_user() so hyundaiuni signups do not create waste-biz public.profiles rows
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF COALESCE(NEW.raw_app_meta_data->>'project', NEW.raw_user_meta_data->>'app_project', '') = 'hyundaiuni' THEN
    RETURN NEW;
  END IF;
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$function$;

-- Triggers
DROP TRIGGER IF EXISTS on_auth_user_created_hyundaiuni ON auth.users;
CREATE TRIGGER on_auth_user_created_hyundaiuni
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION hyundaiuni.handle_new_user();
DROP TRIGGER IF EXISTS customers_set_updated_at ON hyundaiuni.customers;
CREATE TRIGGER customers_set_updated_at BEFORE UPDATE ON hyundaiuni.customers FOR EACH ROW EXECUTE FUNCTION hyundaiuni.update_updated_at_column();
DROP TRIGGER IF EXISTS dispatch_completed_create_invoice ON hyundaiuni.dispatches;
CREATE TRIGGER dispatch_completed_create_invoice AFTER UPDATE OF status ON hyundaiuni.dispatches FOR EACH ROW EXECUTE FUNCTION hyundaiuni.auto_create_invoice_on_dispatch_complete();
DROP TRIGGER IF EXISTS dispatches_set_updated_at ON hyundaiuni.dispatches;
CREATE TRIGGER dispatches_set_updated_at BEFORE UPDATE ON hyundaiuni.dispatches FOR EACH ROW EXECUTE FUNCTION hyundaiuni.update_updated_at_column();
DROP TRIGGER IF EXISTS inquiry_updated_at_trigger ON hyundaiuni.inquiries;
CREATE TRIGGER inquiry_updated_at_trigger BEFORE UPDATE ON hyundaiuni.inquiries FOR EACH ROW EXECUTE FUNCTION hyundaiuni.update_inquiry_updated_at();
DROP TRIGGER IF EXISTS invoices_set_updated_at ON hyundaiuni.invoices;
CREATE TRIGGER invoices_set_updated_at BEFORE UPDATE ON hyundaiuni.invoices FOR EACH ROW EXECUTE FUNCTION hyundaiuni.update_updated_at_column();
DROP TRIGGER IF EXISTS notices_updated_at ON hyundaiuni.notices;
CREATE TRIGGER notices_updated_at BEFORE UPDATE ON hyundaiuni.notices FOR EACH ROW EXECUTE FUNCTION hyundaiuni.set_notices_updated_at();
DROP TRIGGER IF EXISTS portfolio_updated_at ON hyundaiuni.portfolio_items;
CREATE TRIGGER portfolio_updated_at BEFORE UPDATE ON hyundaiuni.portfolio_items FOR EACH ROW EXECUTE FUNCTION hyundaiuni.set_portfolio_updated_at();
DROP TRIGGER IF EXISTS profiles_updated_at ON hyundaiuni.profiles;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON hyundaiuni.profiles FOR EACH ROW EXECUTE FUNCTION hyundaiuni.set_updated_at();
DROP TRIGGER IF EXISTS quotations_set_updated_at ON hyundaiuni.quotations;
CREATE TRIGGER quotations_set_updated_at BEFORE UPDATE ON hyundaiuni.quotations FOR EACH ROW EXECUTE FUNCTION hyundaiuni.update_updated_at_column();
DROP TRIGGER IF EXISTS site_settings_updated_at ON hyundaiuni.site_settings;
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON hyundaiuni.site_settings FOR EACH ROW EXECUTE FUNCTION hyundaiuni.set_site_settings_updated_at();

-- Enable RLS
ALTER TABLE hyundaiuni.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.inquiry_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.dispatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.brochure_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE hyundaiuni.checklist_leads ENABLE ROW LEVEL SECURITY;

-- RLS Policies on hyundaiuni.*
DROP POLICY IF EXISTS "brochure_public_insert" ON hyundaiuni.brochure_requests;
CREATE POLICY "brochure_public_insert" ON hyundaiuni.brochure_requests AS PERMISSIVE FOR INSERT TO public WITH CHECK (true);
DROP POLICY IF EXISTS "brochure_staff_select" ON hyundaiuni.brochure_requests;
CREATE POLICY "brochure_staff_select" ON hyundaiuni.brochure_requests AS PERMISSIVE FOR SELECT TO public USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['admin'::text, 'super_admin'::text, 'sales_rep'::text, 'sales_manager'::text, 'dispatcher'::text, 'accountant'::text]))))));
DROP POLICY IF EXISTS "brochure_staff_update" ON hyundaiuni.brochure_requests;
CREATE POLICY "brochure_staff_update" ON hyundaiuni.brochure_requests AS PERMISSIVE FOR UPDATE TO public USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role = ANY (ARRAY['admin'::text, 'super_admin'::text, 'sales_rep'::text, 'sales_manager'::text, 'dispatcher'::text, 'accountant'::text]))))));
DROP POLICY IF EXISTS "checklist_public_insert" ON hyundaiuni.checklist_leads;
CREATE POLICY "checklist_public_insert" ON hyundaiuni.checklist_leads AS PERMISSIVE FOR INSERT TO public WITH CHECK (true);
DROP POLICY IF EXISTS "checklist_staff_select" ON hyundaiuni.checklist_leads;
CREATE POLICY "checklist_staff_select" ON hyundaiuni.checklist_leads AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "Staff can manage customers" ON hyundaiuni.customers;
CREATE POLICY "Staff can manage customers" ON hyundaiuni.customers AS PERMISSIVE FOR ALL TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "Staff can manage dispatches" ON hyundaiuni.dispatches;
CREATE POLICY "Staff can manage dispatches" ON hyundaiuni.dispatches AS PERMISSIVE FOR ALL TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "Allow anon insert" ON hyundaiuni.inquiries;
CREATE POLICY "Allow anon insert" ON hyundaiuni.inquiries AS PERMISSIVE FOR INSERT TO public WITH CHECK (true);
DROP POLICY IF EXISTS "Staff can update inquiries" ON hyundaiuni.inquiries;
CREATE POLICY "Staff can update inquiries" ON hyundaiuni.inquiries AS PERMISSIVE FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "Staff can view inquiries" ON hyundaiuni.inquiries;
CREATE POLICY "Staff can view inquiries" ON hyundaiuni.inquiries AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "customer_select_own_inquiries" ON hyundaiuni.inquiries;
CREATE POLICY "customer_select_own_inquiries" ON hyundaiuni.inquiries AS PERMISSIVE FOR SELECT TO public USING ((auth.uid() = user_id));
DROP POLICY IF EXISTS "Staff can insert activities" ON hyundaiuni.inquiry_activities;
CREATE POLICY "Staff can insert activities" ON hyundaiuni.inquiry_activities AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "Staff can view activities" ON hyundaiuni.inquiry_activities;
CREATE POLICY "Staff can view activities" ON hyundaiuni.inquiry_activities AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "Staff can manage invoices" ON hyundaiuni.invoices;
CREATE POLICY "Staff can manage invoices" ON hyundaiuni.invoices AS PERMISSIVE FOR ALL TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "notices_public_read" ON hyundaiuni.notices;
CREATE POLICY "notices_public_read" ON hyundaiuni.notices AS PERMISSIVE FOR SELECT TO public USING (true);
DROP POLICY IF EXISTS "notices_service_write" ON hyundaiuni.notices;
CREATE POLICY "notices_service_write" ON hyundaiuni.notices AS PERMISSIVE FOR ALL TO public USING ((auth.role() = 'service_role'::text)) WITH CHECK ((auth.role() = 'service_role'::text));
DROP POLICY IF EXISTS "portfolio_public_read" ON hyundaiuni.portfolio_items;
CREATE POLICY "portfolio_public_read" ON hyundaiuni.portfolio_items AS PERMISSIVE FOR SELECT TO public USING (true);
DROP POLICY IF EXISTS "portfolio_service_write" ON hyundaiuni.portfolio_items;
CREATE POLICY "portfolio_service_write" ON hyundaiuni.portfolio_items AS PERMISSIVE FOR ALL TO public USING ((auth.role() = 'service_role'::text)) WITH CHECK ((auth.role() = 'service_role'::text));
DROP POLICY IF EXISTS "own profile select" ON hyundaiuni.profiles;
CREATE POLICY "own profile select" ON hyundaiuni.profiles AS PERMISSIVE FOR SELECT TO public USING ((auth.uid() = id));
DROP POLICY IF EXISTS "Staff can manage quotations" ON hyundaiuni.quotations;
CREATE POLICY "Staff can manage quotations" ON hyundaiuni.quotations AS PERMISSIVE FOR ALL TO authenticated USING ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text)))));
DROP POLICY IF EXISTS "site_settings_service_write" ON hyundaiuni.site_settings;
CREATE POLICY "site_settings_service_write" ON hyundaiuni.site_settings AS PERMISSIVE FOR ALL TO public USING ((auth.role() = 'service_role'::text)) WITH CHECK ((auth.role() = 'service_role'::text));
DROP POLICY IF EXISTS "site_settings_staff_read" ON hyundaiuni.site_settings;
CREATE POLICY "site_settings_staff_read" ON hyundaiuni.site_settings AS PERMISSIVE FOR SELECT TO public USING ((auth.role() = 'service_role'::text));

-- Storage RLS Policies for hyundaiuni-* buckets
DROP POLICY IF EXISTS "hyundaiuni_Public read quote PDFs" ON storage.objects;
CREATE POLICY "hyundaiuni_Public read quote PDFs" ON storage.objects AS PERMISSIVE FOR SELECT TO public USING ((bucket_id = 'hyundaiuni-quotes'::text));
DROP POLICY IF EXISTS "hyundaiuni_Staff can delete quote PDFs" ON storage.objects;
CREATE POLICY "hyundaiuni_Staff can delete quote PDFs" ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = 'hyundaiuni-quotes'::text) AND (EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text))))));
DROP POLICY IF EXISTS "hyundaiuni_Staff can upload quote PDFs" ON storage.objects;
CREATE POLICY "hyundaiuni_Staff can upload quote PDFs" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'hyundaiuni-quotes'::text) AND (EXISTS ( SELECT 1
   FROM hyundaiuni.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role <> 'customer'::text))))));
DROP POLICY IF EXISTS "hyundaiuni_content_images_public_read" ON storage.objects;
CREATE POLICY "hyundaiuni_content_images_public_read" ON storage.objects AS PERMISSIVE FOR SELECT TO public USING ((bucket_id = 'hyundaiuni-content-images'::text));
DROP POLICY IF EXISTS "hyundaiuni_content_images_service_delete" ON storage.objects;
CREATE POLICY "hyundaiuni_content_images_service_delete" ON storage.objects AS PERMISSIVE FOR DELETE TO public USING (((bucket_id = 'hyundaiuni-content-images'::text) AND (auth.role() = 'service_role'::text)));
DROP POLICY IF EXISTS "hyundaiuni_content_images_service_insert" ON storage.objects;
CREATE POLICY "hyundaiuni_content_images_service_insert" ON storage.objects AS PERMISSIVE FOR INSERT TO public WITH CHECK (((bucket_id = 'hyundaiuni-content-images'::text) AND (auth.role() = 'service_role'::text)));

-- Grants for Data API roles (anon, authenticated, service_role)
GRANT USAGE ON SCHEMA hyundaiuni TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA hyundaiuni TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA hyundaiuni TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA hyundaiuni TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA hyundaiuni GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA hyundaiuni GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA hyundaiuni GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- Register hyundaiuni in ilgam hub
INSERT INTO ilgam.projects (slug, name, domain, db_schema, status)
VALUES ('hyundaiuni', 'hyundai-uni-website', 'hyundaiuni.kr', 'hyundaiuni', 'live')
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name, domain = EXCLUDED.domain, db_schema = EXCLUDED.db_schema, status = EXCLUDED.status;
