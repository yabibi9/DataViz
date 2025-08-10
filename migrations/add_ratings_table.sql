-- Migration: Add ratings table for 8-pillar scoring system
-- Created: January 2025

CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    afr_score DECIMAL(4,2) NOT NULL CHECK (afr_score >= 0 AND afr_score <= 10),
    confidence_pct INTEGER NOT NULL CHECK (confidence_pct >= 0 AND confidence_pct <= 100),
    methodology_version VARCHAR(20) NOT NULL DEFAULT '1.0.0',
    pillar_jsonb JSONB NOT NULL,
    inputs_jsonb JSONB,
    data_sources JSONB,
    calculation_notes TEXT,
    verifier_id INTEGER REFERENCES users(id),
    last_verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ratings_project_id ON ratings(project_id);
CREATE INDEX IF NOT EXISTS idx_ratings_created_at ON ratings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ratings_methodology_version ON ratings(methodology_version);
CREATE INDEX IF NOT EXISTS idx_ratings_afr_score ON ratings(afr_score DESC);

-- Add AFR score cache field to projects table if it doesn't exist
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS afr_score_cache DECIMAL(4,2),
ADD COLUMN IF NOT EXISTS afr_score_updated_at TIMESTAMP;

-- Create index on cached score
CREATE INDEX IF NOT EXISTS idx_projects_afr_score_cache ON projects(afr_score_cache DESC);