ALTER TABLE team_match_vote
ADD COLUMN IF NOT EXISTS vote_status TEXT NOT NULL DEFAULT 'pending';
