BEGIN;

CREATE TABLE clinics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash TEXT NOT NULL,
    phone VARCHAR(20),
    appointment_preferences TEXT,
    role VARCHAR(20) NOT NULL DEFAULT 'PATIENT'
        CHECK (role IN ('PATIENT','DOCTOR','RECEPTIONIST','CLINIC_ADMIN','SUPER_ADMIN')),
    clinic_id UUID REFERENCES clinics(id) ON DELETE RESTRICT,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (account_status IN ('ACTIVE','SUSPENDED','DEACTIVATED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT user_clinic_assignment CHECK (
        (role IN ('RECEPTIONIST','CLINIC_ADMIN') AND clinic_id IS NOT NULL)
        OR (role IN ('PATIENT','DOCTOR','SUPER_ADMIN') AND clinic_id IS NULL)
    )
);

CREATE UNIQUE INDEX uq_users_email_lower ON users (LOWER(email));

CREATE TABLE specializations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
    specialization_id UUID NOT NULL REFERENCES specializations(id) ON DELETE RESTRICT,
    medical_license VARCHAR(100) UNIQUE,
    qualifications TEXT,
    experience_years INTEGER CHECK (experience_years >= 0),
    bio TEXT
);

CREATE TABLE doctor_clinics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE RESTRICT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE','INACTIVE')),
    UNIQUE (doctor_id, clinic_id),
    UNIQUE (id, clinic_id)
);

CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    consultation_type VARCHAR(20) NOT NULL
        CHECK (consultation_type IN ('IN_PERSON','ONLINE')),
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
    price NUMERIC(10,2) CHECK (price IS NULL OR price >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE','INACTIVE')),
    UNIQUE (id, clinic_id)
);

CREATE TABLE doctor_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_clinic_id UUID NOT NULL,
    clinic_id UUID NOT NULL,
    service_id UUID NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE'
        CHECK (status IN ('AVAILABLE','UNAVAILABLE')),
    CHECK (end_time > start_time),
    FOREIGN KEY (doctor_clinic_id, clinic_id)
        REFERENCES doctor_clinics(id, clinic_id) ON DELETE RESTRICT,
    FOREIGN KEY (service_id, clinic_id)
        REFERENCES services(id, clinic_id) ON DELETE RESTRICT
);
CREATE INDEX idx_schedules_clinic_time ON doctor_schedules(clinic_id, start_time);
CREATE INDEX idx_schedules_doctor_time ON doctor_schedules(doctor_clinic_id, start_time);
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE doctor_schedules ADD CONSTRAINT no_overlapping_slots_per_assignment
    EXCLUDE USING gist (
        doctor_clinic_id WITH =,
        tstzrange(start_time, end_time, '[)') WITH &&
    );

CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    schedule_id UUID NOT NULL REFERENCES doctor_schedules(id) ON DELETE RESTRICT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','CONFIRMED','COMPLETED','CANCELLED','NO_SHOW')),
    reason TEXT,
    consultation_notes TEXT,
    booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_appointments_active_slot ON appointments(schedule_id)
    WHERE status IN ('PENDING','CONFIRMED','COMPLETED','NO_SHOW');
CREATE INDEX idx_appointments_patient ON appointments(patient_id, booked_at DESC);
CREATE INDEX idx_appointments_schedule ON appointments(schedule_id);

CREATE TABLE identity_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    document_type VARCHAR(30) NOT NULL
        CHECK (document_type IN ('NIC','PASSPORT','DRIVING_LICENSE')),
    document_storage_key TEXT NOT NULL,
    verified_document_number VARCHAR(40),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    CONSTRAINT approved_identity_requires_document_number CHECK (
        status <> 'APPROVED'
        OR (
            verified_document_number IS NOT NULL
            AND REGEXP_REPLACE(verified_document_number, '[^A-Za-z0-9]', '', 'g') <> ''
        )
    ),
    CONSTRAINT document_number_only_when_approved CHECK (
        status = 'APPROVED' OR verified_document_number IS NULL
    ),
    CONSTRAINT approved_identity_requires_reviewer CHECK (
        status <> 'APPROVED' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    )
);
CREATE UNIQUE INDEX uq_identity_pending_per_patient ON identity_verifications(patient_id)
    WHERE status = 'PENDING';

CREATE UNIQUE INDEX uq_identity_approved_per_patient ON identity_verifications(patient_id)
    WHERE status = 'APPROVED';

CREATE UNIQUE INDEX uq_identity_approved_document_number ON identity_verifications (
    document_type,
    UPPER(REGEXP_REPLACE(verified_document_number, '[^A-Za-z0-9]', '', 'g'))
) WHERE status = 'APPROVED';

CREATE TABLE email_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    otp_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);

CREATE TABLE support_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    clinic_id UUID REFERENCES clinics(id) ON DELETE RESTRICT,
    appointment_id UUID REFERENCES appointments(id) ON DELETE RESTRICT,
    type VARCHAR(30) NOT NULL
        CHECK (type IN ('INQUIRY','COMPLAINT','FEEDBACK','APPOINTMENT_REQUEST')),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN','IN_PROGRESS','RESOLVED','CLOSED')),
    admin_response TEXT,
    handled_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_support_clinic_status ON support_requests(clinic_id, status);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id UUID,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (jsonb_typeof(details) = 'object')
);
CREATE INDEX idx_audit_actor_time ON audit_logs(actor_user_id, created_at DESC);
CREATE INDEX idx_audit_entity_time ON audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX idx_audit_clinic_time ON audit_logs(clinic_id, created_at DESC);

COMMIT;
