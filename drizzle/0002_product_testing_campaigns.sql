CREATE TABLE IF NOT EXISTS product_testing_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL REFERENCES brand_profiles(id) ON DELETE CASCADE,
  title text NOT NULL, product_name text NOT NULL, product_description text NOT NULL, category text NOT NULL,
  product_count integer NOT NULL CHECK (product_count > 0), eligibility text, requirements text NOT NULL,
  instagram_deliverable text NOT NULL, deadline timestamptz NOT NULL, custom_questions text,
  status text NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live','closed','complete')),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS product_campaign_brand_idx ON product_testing_campaigns(brand_id);
CREATE INDEX IF NOT EXISTS product_campaign_status_deadline_idx ON product_testing_campaigns(status, deadline);
CREATE TABLE IF NOT EXISTS product_testing_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campaign_id uuid NOT NULL REFERENCES product_testing_campaigns(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE, message text,
  status text NOT NULL DEFAULT 'interested' CHECK (status IN ('interested','selected','declined','completed')),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (campaign_id, creator_id)
);
CREATE INDEX IF NOT EXISTS product_application_campaign_idx ON product_testing_applications(campaign_id);
CREATE INDEX IF NOT EXISTS product_application_creator_idx ON product_testing_applications(creator_id);
