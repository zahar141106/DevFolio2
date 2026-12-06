CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR NOT NULL,
    email VARCHAR NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    is_verified BOOLEAN DEFAULT FALSE,
    verification_code VARCHAR,
    verification_expires TIMESTAMP,
    avatar_url TEXT,
    github_token TEXT,
    github_username VARCHAR,
    github_avatar_url TEXT,
    github_profile_name VARCHAR,
    github_bio TEXT,
    github_company VARCHAR,
    github_location VARCHAR,
    github_followers INTEGER DEFAULT 0,
    github_following INTEGER DEFAULT 0,
    github_public_repos INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS github_data (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    github_username VARCHAR,
    repos JSONB DEFAULT '[]'::jsonb,
    languages_stats JSONB DEFAULT '{}'::jsonb,
    main_language VARCHAR,
    ai_analysis JSONB,
    last_updated TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_portfolios (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    template_id INTEGER DEFAULT 1,
    display_name VARCHAR,
    portfolio_avatar_url TEXT,
    selected_repos JSONB DEFAULT '[]'::jsonb,
    public_slug VARCHAR NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT NOW(),
    custom_layout JSONB
);
