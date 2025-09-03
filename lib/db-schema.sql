-- Create users table
CREATE TABLE IF NOT EXISTS users (
  "userId" TEXT PRIMARY KEY,
  "preferences" TEXT[] DEFAULT '{}',
  "saved_locations" TEXT[] DEFAULT '{}',
  "onboarding_complete" BOOLEAN DEFAULT FALSE,
  "subscription_tier" TEXT DEFAULT 'free',
  "subscription_expiry" TIMESTAMP WITH TIME ZONE,
  "email" TEXT,
  "display_name" TEXT,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "last_login" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create venues table
CREATE TABLE IF NOT EXISTS venues (
  "venueId" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "categories" TEXT[] NOT NULL DEFAULT '{}',
  "description" TEXT,
  "website" TEXT,
  "phone" TEXT,
  "hours" JSONB,
  "price_level" SMALLINT,
  "rating" DOUBLE PRECISION,
  "photos" TEXT[],
  "place_id" TEXT
);

-- Create recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
  "recommendationId" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "venue_name" TEXT NOT NULL,
  "location" JSONB NOT NULL,
  "address" TEXT,
  "social_media_url" TEXT NOT NULL,
  "trend_score" INTEGER NOT NULL,
  "vibe_tags" TEXT[] NOT NULL DEFAULT '{}',
  "image_url" TEXT NOT NULL,
  "video_url" TEXT,
  "timestamp" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "source_platform" TEXT NOT NULL,
  "engagement_metrics" JSONB,
  "sentiment_score" DOUBLE PRECISION,
  "venueId" UUID REFERENCES venues("venueId")
);

-- Create subscription_plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" TEXT NOT NULL,
  "price" NUMERIC(10, 2) NOT NULL,
  "interval" TEXT NOT NULL,
  "features" TEXT[] NOT NULL DEFAULT '{}',
  "is_popular" BOOLEAN DEFAULT FALSE,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_recommendations_trend_score ON recommendations("trend_score" DESC);
CREATE INDEX IF NOT EXISTS idx_recommendations_vibe_tags ON recommendations USING GIN("vibe_tags");
CREATE INDEX IF NOT EXISTS idx_venues_location ON venues("latitude", "longitude");
CREATE INDEX IF NOT EXISTS idx_users_subscription ON users("subscription_tier", "subscription_expiry");

-- Insert default subscription plans
INSERT INTO subscription_plans ("name", "price", "interval", "features", "is_popular")
VALUES 
  ('Free', 0, 'month', ARRAY['Basic recommendations', 'Map view', 'Limited filters'], FALSE),
  ('Premium', 5, 'month', ARRAY['Advanced filtering', 'Personalized vibe matching', 'Trend insights', 'No ads', 'Save unlimited locations'], TRUE)
ON CONFLICT DO NOTHING;

-- Create RLS policies for security

-- Users table policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own data"
  ON users FOR SELECT
  USING (auth.uid() = "userId");

CREATE POLICY "Users can update their own data"
  ON users FOR UPDATE
  USING (auth.uid() = "userId");

CREATE POLICY "Users can insert their own data"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = "userId");

-- Recommendations table policies
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view recommendations"
  ON recommendations FOR SELECT
  USING (true);

-- Venues table policies
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view venues"
  ON venues FOR SELECT
  USING (true);

-- Subscription plans table policies
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view subscription plans"
  ON subscription_plans FOR SELECT
  USING (true);

