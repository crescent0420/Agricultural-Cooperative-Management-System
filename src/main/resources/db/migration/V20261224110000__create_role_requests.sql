-- A user asks for another role; an administrator approves, or denies with a reason. Old requests are kept as history.
CREATE TABLE role_requests (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         BIGINT       NOT NULL,
    previous_role   VARCHAR(32)  NOT NULL,
    requested_role  VARCHAR(32)  NOT NULL,
    district_id     BIGINT,
    reason          VARCHAR(500) NOT NULL,
    status          VARCHAR(16)  NOT NULL,
    decided_by      BIGINT,
    decided_at      TIMESTAMPTZ,
    denial_reason   VARCHAR(500),
    version         BIGINT       NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT fk_role_requests_user FOREIGN KEY (user_id) REFERENCES app_users (id),
    CONSTRAINT fk_role_requests_district FOREIGN KEY (district_id) REFERENCES districts (id),
    CONSTRAINT fk_role_requests_decided_by FOREIGN KEY (decided_by) REFERENCES app_users (id),
    CONSTRAINT ck_role_requests_status CHECK (status IN ('PENDING', 'APPROVED', 'DENIED', 'CANCELLED')),
    -- Approved and denied requests say who decided and when; the others were not decided by anybody.
    CONSTRAINT ck_role_requests_decision CHECK (
        (status IN ('APPROVED', 'DENIED')) = (decided_by IS NOT NULL AND decided_at IS NOT NULL)),
    CONSTRAINT ck_role_requests_denial_reason CHECK ((status = 'DENIED') = (denial_reason IS NOT NULL))
);

-- At most one waiting request per user, also when two arrive at the same moment.
CREATE UNIQUE INDEX uq_role_requests_one_pending ON role_requests (user_id) WHERE status = 'PENDING';
CREATE INDEX idx_role_requests_user ON role_requests (user_id);
CREATE INDEX idx_role_requests_status ON role_requests (status);

CREATE TRIGGER trg_role_requests_updated_at BEFORE UPDATE ON role_requests
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
