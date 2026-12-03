import { pool } from "@/db";

export type ProductCampaign = {
  id: string;
  brandId: string;
  businessName: string;
  title: string;
  productName: string;
  productDescription: string;
  productImageUrl: string | null;
  category: string;
  productCount: number;
  eligibility: string | null;
  requirements: string;
  instagramDeliverable: string;
  deadline: Date;
  customQuestions: string | null;
  status: string;
  createdAt: Date;
  applicationCount: number;
};

export type CampaignApplication = {
  id: string;
  campaignId: string;
  creatorId: string;
  creatorSlug: string;
  creatorName: string;
  creatorEmail: string;
  message: string | null;
  status: string;
  createdAt: Date;
};

let setupPromise: Promise<void> | null = null;

export function ensureCampaignTables() {
  if (!setupPromise) setupPromise = (async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS product_testing_campaigns (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        brand_id uuid NOT NULL REFERENCES brand_profiles(id) ON DELETE CASCADE,
        title text NOT NULL,
        product_name text NOT NULL,
        product_description text NOT NULL,
        product_image_url text,
        category text NOT NULL,
        product_count integer NOT NULL CHECK (product_count > 0),
        eligibility text,
        requirements text NOT NULL,
        instagram_deliverable text NOT NULL,
        deadline timestamptz NOT NULL,
        custom_questions text,
        status text NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live','closed','complete')),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS product_campaign_brand_idx ON product_testing_campaigns(brand_id);
      CREATE INDEX IF NOT EXISTS product_campaign_status_deadline_idx ON product_testing_campaigns(status, deadline);
      CREATE TABLE IF NOT EXISTS product_testing_applications (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        campaign_id uuid NOT NULL REFERENCES product_testing_campaigns(id) ON DELETE CASCADE,
        creator_id uuid NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
        message text,
        status text NOT NULL DEFAULT 'interested' CHECK (status IN ('interested','selected','declined','completed')),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (campaign_id, creator_id)
      );
      CREATE INDEX IF NOT EXISTS product_application_campaign_idx ON product_testing_applications(campaign_id);
      CREATE INDEX IF NOT EXISTS product_application_creator_idx ON product_testing_applications(creator_id);
      ALTER TABLE product_testing_campaigns ADD COLUMN IF NOT EXISTS product_image_url text;
    `);
  })().catch((error) => { setupPromise = null; throw error; });
  return setupPromise;
}

const campaignSelect = `
  SELECT c.id, c.brand_id AS "brandId", b.business_name AS "businessName", c.title,
    c.product_name AS "productName", c.product_description AS "productDescription", c.product_image_url AS "productImageUrl", c.category,
    c.product_count AS "productCount", c.eligibility, c.requirements,
    c.instagram_deliverable AS "instagramDeliverable", c.deadline, c.custom_questions AS "customQuestions",
    c.status, c.created_at AS "createdAt", count(a.id)::int AS "applicationCount"
  FROM product_testing_campaigns c
  JOIN brand_profiles b ON b.id = c.brand_id
  LEFT JOIN product_testing_applications a ON a.campaign_id = c.id
`;

export async function listLiveCampaigns() {
  await ensureCampaignTables();
  const result = await pool.query(`${campaignSelect} WHERE c.status = 'live' AND c.deadline >= now() GROUP BY c.id, b.business_name ORDER BY c.created_at DESC`);
  return result.rows as ProductCampaign[];
}

export async function listBrandCampaigns(brandId: string) {
  await ensureCampaignTables();
  const result = await pool.query(`${campaignSelect} WHERE c.brand_id = $1 GROUP BY c.id, b.business_name ORDER BY c.created_at DESC`, [brandId]);
  return result.rows as ProductCampaign[];
}

export async function listCampaignApplications(campaignIds: string[]) {
  await ensureCampaignTables();
  if (!campaignIds.length) return [] as CampaignApplication[];
  const result = await pool.query(`
    SELECT a.id, a.campaign_id AS "campaignId", a.creator_id AS "creatorId", p.slug AS "creatorSlug", p.display_name AS "creatorName",
      u.email AS "creatorEmail", a.message, a.status, a.created_at AS "createdAt"
    FROM product_testing_applications a
    JOIN creator_profiles p ON p.id = a.creator_id
    JOIN users u ON u.id = p.user_id
    WHERE a.campaign_id = ANY($1::uuid[])
    ORDER BY a.created_at DESC
  `, [campaignIds]);
  return result.rows as CampaignApplication[];
}

export async function listCreatorApplicationIds(creatorId: string) {
  await ensureCampaignTables();
  const result = await pool.query(`SELECT campaign_id AS "campaignId" FROM product_testing_applications WHERE creator_id = $1`, [creatorId]);
  return new Set<string>(result.rows.map((row) => row.campaignId));
}

export async function createCampaign(input: Omit<ProductCampaign, "id" | "businessName" | "createdAt" | "applicationCount">) {
  await ensureCampaignTables();
  const result = await pool.query(`
    INSERT INTO product_testing_campaigns
      (brand_id, title, product_name, product_description, product_image_url, category, product_count, eligibility, requirements, instagram_deliverable, deadline, custom_questions, status)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'live') RETURNING id
  `, [input.brandId, input.title, input.productName, input.productDescription, input.productImageUrl, input.category, input.productCount, input.eligibility, input.requirements, input.instagramDeliverable, input.deadline, input.customQuestions]);
  return result.rows[0].id as string;
}

export async function applyToCampaign(campaignId: string, creatorId: string, message: string | null) {
  await ensureCampaignTables();
  const result = await pool.query(`
    INSERT INTO product_testing_applications (campaign_id, creator_id, message)
    SELECT c.id, $2, $3 FROM product_testing_campaigns c
    WHERE c.id = $1 AND c.status = 'live' AND c.deadline >= now()
    ON CONFLICT (campaign_id, creator_id) DO NOTHING
    RETURNING id
  `, [campaignId, creatorId, message]);
  return result.rowCount === 1;
}

export async function campaignNotificationDetails(campaignId: string) {
  await ensureCampaignTables();
  const result = await pool.query(`
    SELECT c.title, c.product_name AS "productName", b.business_name AS "businessName", u.email AS "brandEmail"
    FROM product_testing_campaigns c JOIN brand_profiles b ON b.id = c.brand_id JOIN users u ON u.id = b.user_id
    WHERE c.id = $1 LIMIT 1
  `, [campaignId]);
  return result.rows[0] as { title: string; productName: string; businessName: string; brandEmail: string } | undefined;
}
