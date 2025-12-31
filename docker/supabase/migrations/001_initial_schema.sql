-- ABA Vantage Database Schema
-- Initial migration for PostgreSQL/Supabase

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Staff/Users table
CREATE TABLE IF NOT EXISTS staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('BCBA', 'RBT', 'Admin')),
    avatar TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    date_of_birth DATE NOT NULL,
    diagnosis TEXT,
    insurance_provider TEXT,
    archetype TEXT CHECK (archetype IN ('mastery', 'stalled', 'high-variance')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Staff-Client assignments (caseload)
CREATE TABLE IF NOT EXISTS staff_clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_id UUID REFERENCES staff(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(staff_id, client_id)
);

-- Behavior targets
CREATE TABLE IF NOT EXISTS behavior_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    definition TEXT,
    category TEXT,
    domain_id TEXT,
    measurement_type TEXT NOT NULL CHECK (measurement_type IN ('frequency', 'duration', 'percentage')),
    baseline NUMERIC,
    goal NUMERIC,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'mastered', 'on-hold')),
    color TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    therapist_id UUID REFERENCES staff(id) ON DELETE SET NULL,
    therapist_name TEXT,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in-progress', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Session target data (data points collected during session)
CREATE TABLE IF NOT EXISTS session_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    target_id UUID REFERENCES behavior_targets(id) ON DELETE CASCADE,
    target_name TEXT NOT NULL,
    value NUMERIC NOT NULL DEFAULT 0,
    trials INTEGER,
    successful_trials INTEGER,
    notes JSONB, -- Array of {timestamp, note}
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crisis events during sessions
CREATE TABLE IF NOT EXISTS crisis_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    duration INTEGER NOT NULL, -- in seconds
    antecedent TEXT,
    behavior_type TEXT,
    intensity TEXT CHECK (intensity IN ('low', 'moderate', 'high', 'severe')),
    interventions_used TEXT[],
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Alerts/notifications
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('plateau', 'regression', 'missing-data', 'auth-expiring', 'milestone', 'crisis')),
    title TEXT NOT NULL,
    message TEXT,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    dismissed BOOLEAN DEFAULT FALSE,
    acknowledged_by UUID REFERENCES staff(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clinical messages (team communication)
CREATE TABLE IF NOT EXISTS clinical_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    author_id UUID REFERENCES staff(id) ON DELETE SET NULL,
    author_name TEXT NOT NULL,
    author_role TEXT,
    content TEXT NOT NULL,
    pinned BOOLEAN DEFAULT FALSE,
    read_by UUID[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Calendar events
CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    client_name TEXT,
    therapist_id UUID REFERENCES staff(id) ON DELETE SET NULL,
    therapist_name TEXT,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('session', 'meeting', 'assessment', 'training', 'other')),
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location TEXT,
    notes TEXT,
    recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Insights (stored recommendations)
CREATE TABLE IF NOT EXISTS ai_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    accepted BOOLEAN DEFAULT FALSE,
    dismissed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) Policies
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE behavior_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE crisis_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

-- Policy: Staff can read their own profile
CREATE POLICY "Staff can read own profile" ON staff
    FOR SELECT USING (auth.uid() = auth_id);

-- Policy: Staff can update their own profile
CREATE POLICY "Staff can update own profile" ON staff
    FOR UPDATE USING (auth.uid() = auth_id);

-- Policy: Admins can manage all staff
CREATE POLICY "Admins can manage staff" ON staff
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM staff s
            WHERE s.auth_id = auth.uid()
            AND s.role = 'Admin'
        )
    );

-- Policy: Staff can view clients in their caseload
CREATE POLICY "Staff can view assigned clients" ON clients
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM staff_clients sc
            JOIN staff s ON s.id = sc.staff_id
            WHERE sc.client_id = clients.id
            AND s.auth_id = auth.uid()
        )
        OR
        EXISTS (
            SELECT 1 FROM staff s
            WHERE s.auth_id = auth.uid()
            AND s.role IN ('BCBA', 'Admin')
        )
    );

-- Policy: BCBAs and Admins can manage clients
CREATE POLICY "BCBAs can manage clients" ON clients
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM staff s
            WHERE s.auth_id = auth.uid()
            AND s.role IN ('BCBA', 'Admin')
        )
    );

-- Policy: Staff can view and create sessions for their clients
CREATE POLICY "Staff can manage sessions for assigned clients" ON sessions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM staff_clients sc
            JOIN staff s ON s.id = sc.staff_id
            WHERE sc.client_id = sessions.client_id
            AND s.auth_id = auth.uid()
        )
        OR
        EXISTS (
            SELECT 1 FROM staff s
            WHERE s.auth_id = auth.uid()
            AND s.role IN ('BCBA', 'Admin')
        )
    );

-- Policy: Staff can view and manage behavior targets for assigned clients
CREATE POLICY "Staff can manage targets for assigned clients" ON behavior_targets
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM staff_clients sc
            JOIN staff s ON s.id = sc.staff_id
            WHERE sc.client_id = behavior_targets.client_id
            AND s.auth_id = auth.uid()
        )
        OR
        EXISTS (
            SELECT 1 FROM staff s
            WHERE s.auth_id = auth.uid()
            AND s.role IN ('BCBA', 'Admin')
        )
    );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_staff_auth_id ON staff(auth_id);
CREATE INDEX IF NOT EXISTS idx_staff_clients_staff ON staff_clients(staff_id);
CREATE INDEX IF NOT EXISTS idx_staff_clients_client ON staff_clients(client_id);
CREATE INDEX IF NOT EXISTS idx_sessions_client ON sessions(client_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date);
CREATE INDEX IF NOT EXISTS idx_sessions_therapist ON sessions(therapist_id);
CREATE INDEX IF NOT EXISTS idx_behavior_targets_client ON behavior_targets(client_id);
CREATE INDEX IF NOT EXISTS idx_session_targets_session ON session_targets(session_id);
CREATE INDEX IF NOT EXISTS idx_alerts_client ON alerts(client_id);
CREATE INDEX IF NOT EXISTS idx_clinical_messages_client ON clinical_messages(client_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_date ON calendar_events(date);
CREATE INDEX IF NOT EXISTS idx_calendar_events_client ON calendar_events(client_id);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_behavior_targets_updated_at BEFORE UPDATE ON behavior_targets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON calendar_events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
