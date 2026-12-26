-- Somente homologação uwxkqxogymsrmytoklaz. Não executar em produção.
CREATE TABLE public.blackpix_webhook_receipts (
  id uuid PRIMARY KEY,
  received_at timestamptz NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  processing_status text NOT NULL CHECK (processing_status IN ('blocked', 'failed')),
  signature_status text NOT NULL DEFAULT 'verified' CHECK (signature_status = 'verified'),
  error_code text NOT NULL CHECK (error_code IN ('event_processing_unavailable', 'invalid_json', 'invalid_payload', 'request_read_failed', 'signature_verification_failed')),
  http_status integer NOT NULL CHECK (http_status IN (400, 503)),
  duration_ms integer NOT NULL CHECK (duration_ms >= 0)
);

REVOKE ALL ON public.blackpix_webhook_receipts FROM anon, authenticated;
ALTER TABLE public.blackpix_webhook_receipts ENABLE ROW LEVEL SECURITY;
CREATE INDEX blackpix_webhook_receipts_received_at_idx ON public.blackpix_webhook_receipts (received_at DESC);
COMMENT ON TABLE public.blackpix_webhook_receipts IS 'Server-only audit of signature-verified webhook deliveries; excludes payloads, provider identifiers, headers, signatures, secrets and personal data. Unverified attempts are recorded only as sanitized operational logs.';
-- Prepared storage for BlackPix Pix checkout. This migration must be applied
-- before any public checkout is enabled. No client-side table access.
CREATE TABLE public.octa_pix_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'expired', 'canceled')),
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  currency text NOT NULL DEFAULT 'BRL' CHECK (currency = 'BRL'),
  description text NOT NULL CHECK (length(description) BETWEEN 1 AND 255),
  idempotency_key uuid NOT NULL UNIQUE,
  deposit_id text UNIQUE,
  provider_request_id text,
  paid_at timestamptz,
  CONSTRAINT paid_requires_provider_confirmation CHECK (
    status <> 'paid' OR (deposit_id IS NOT NULL AND provider_request_id IS NOT NULL AND paid_at IS NOT NULL)
  )
);
CREATE INDEX octa_pix_orders_status_idx ON public.octa_pix_orders (status, created_at);
ALTER TABLE public.octa_pix_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.octa_pix_orders FROM anon, authenticated;

COMMENT ON TABLE public.octa_pix_orders IS 'Server-managed Pix orders; amounts must be derived from trusted catalog prices, not browser cart totals.';

-- Atomic, replay-safe transition. Only a server-side service-role caller that
-- already verified the deposit with GET /deposits/{id} may invoke this function.
CREATE FUNCTION public.confirm_octa_pix_order(
  p_order_id uuid,
  p_deposit_id text,
  p_request_id text,
  p_amount_cents bigint,
  p_paid_at timestamptz
) RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE v_updated integer;
BEGIN
  IF p_paid_at IS NULL OR p_deposit_id IS NULL OR p_request_id IS NULL THEN
    RETURN false;
  END IF;
  UPDATE public.octa_pix_orders
  SET status = 'paid', paid_at = p_paid_at, updated_at = now()
  WHERE id = p_order_id
    AND status = 'pending'
    AND deposit_id = p_deposit_id
    AND provider_request_id = p_request_id
    AND amount_cents = p_amount_cents
    AND currency = 'BRL';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.confirm_octa_pix_order(uuid,text,text,bigint,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_octa_pix_order(uuid,text,text,bigint,timestamptz) TO service_role;

-- Durable, private inbox for verified BlackPix webhooks.
-- Apply this migration before deploying the new handler.
CREATE TABLE public.blackpix_webhook_inbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  received_at timestamptz NOT NULL DEFAULT now(),
  signature_digest text NOT NULL,
  event_payload jsonb NOT NULL,
  processed_at timestamptz,
  CONSTRAINT blackpix_webhook_inbox_signature_unique UNIQUE (signature_digest),
  CONSTRAINT blackpix_webhook_inbox_payload_object CHECK (jsonb_typeof(event_payload) = 'object')
);
CREATE INDEX blackpix_webhook_inbox_pending_idx
  ON public.blackpix_webhook_inbox (received_at) WHERE processed_at IS NULL;
ALTER TABLE public.blackpix_webhook_inbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.blackpix_webhook_inbox FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.blackpix_webhook_inbox IS
  'Private durable receipt of authenticated BlackPix notifications; processing and payment confirmation are separate.';

-- Server-only lease to coordinate retry workers across multiple instances.
-- Not applied automatically; deploy and verify on staging before production.
ALTER TABLE public.octa_pix_orders
  ADD COLUMN IF NOT EXISTS charge_lease_token uuid,
  ADD COLUMN IF NOT EXISTS charge_lease_until timestamptz;

CREATE FUNCTION public.claim_octa_pix_charge_lease(
  p_order_id uuid,
  p_token uuid,
  p_lease_seconds integer DEFAULT 90
) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE v_updated integer;
BEGIN
  IF p_order_id IS NULL OR p_token IS NULL OR p_lease_seconds IS NULL OR p_lease_seconds < 30 OR p_lease_seconds > 300 THEN
    RETURN false;
  END IF;
  UPDATE public.octa_pix_orders
     SET charge_lease_token = p_token,
         charge_lease_until = clock_timestamp() + make_interval(secs => p_lease_seconds),
         updated_at = clock_timestamp()
   WHERE id = p_order_id
     AND status = 'pending'
     AND deposit_id IS NULL
     AND provider_request_id IS NULL
     AND (charge_lease_until IS NULL OR charge_lease_until < clock_timestamp());
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_octa_pix_charge_lease(uuid,uuid,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_octa_pix_charge_lease(uuid,uuid,integer) TO service_role;

CREATE FUNCTION public.release_octa_pix_charge_lease(
  p_order_id uuid,
  p_token uuid
) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE v_updated integer;
BEGIN
  IF p_order_id IS NULL OR p_token IS NULL THEN RETURN false; END IF;
  UPDATE public.octa_pix_orders
     SET charge_lease_token = NULL, charge_lease_until = NULL, updated_at = clock_timestamp()
   WHERE id = p_order_id AND charge_lease_token = p_token;
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.release_octa_pix_charge_lease(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_octa_pix_charge_lease(uuid,uuid) TO service_role;

-- Staging-only B2B checkout simulation. Apply after review, not to production.
create table public.octa_demo_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id),
  idempotency_key uuid not null,
  request_fingerprint text not null check (length(request_fingerprint) = 64),
  status text not null default 'draft' check (status in ('draft','shipping_pending','ready','failed')),
  subtotal_cents bigint not null check (subtotal_cents > 0),
  shipping_cents bigint check (shipping_cents >= 0),
  total_cents bigint generated always as (subtotal_cents + coalesce(shipping_cents,0)) stored,
  shipping_source text check (shipping_source in ('superfrete','manual_review')),
  created_at timestamptz not null default now(),
  unique (buyer_id, idempotency_key)
);
create table public.octa_demo_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.octa_demo_orders(id) on delete cascade,
  sku text not null,
  quantity integer not null check (quantity between 1 and 99),
  unit_cents bigint not null check (unit_cents > 0),
  unique (order_id, sku)
);
alter table public.octa_demo_orders enable row level security;
alter table public.octa_demo_order_items enable row level security;
revoke all on public.octa_demo_orders, public.octa_demo_order_items from anon, authenticated;
-- Use a server-side authenticated RPC after the catalog and auth model are verified.
-- A single database transaction must insert both the order and its items.

-- External OCTA Supabase only. Do not apply to Lovable Cloud or expose to browsers.
-- Explicit per-admin mapping for the fictitious checkout fixture only.
create table public.octa_demo_admin_links (
  app_user_id uuid primary key,
  buyer_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.octa_demo_admin_links enable row level security;
revoke all on public.octa_demo_admin_links from public, anon, authenticated, service_role;
grant select on public.octa_demo_admin_links to service_role;
-- Insert or remove a verified admin link manually through the database administrator.
-- Never infer the link from an email submitted by a customer.


revoke all on public.octa_pix_orders, public.blackpix_webhook_inbox, public.blackpix_webhook_receipts, public.octa_demo_orders, public.octa_demo_order_items, public.octa_demo_admin_links from public, anon, authenticated, service_role;
grant select, insert, update on public.octa_pix_orders, public.blackpix_webhook_inbox to service_role;
grant select, insert on public.blackpix_webhook_receipts to service_role;
grant select on public.octa_demo_admin_links, public.octa_demo_orders, public.octa_demo_order_items to service_role;
