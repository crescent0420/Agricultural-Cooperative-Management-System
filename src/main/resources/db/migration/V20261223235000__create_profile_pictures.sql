-- Small profile pictures (at most 300 KB each, normally about 15 KB). They live in the database and not on the
-- server's disk, because a hosted container starts with an empty disk each time.
CREATE TABLE profile_pictures (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    content     BYTEA       NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_profile_pictures_size CHECK (octet_length(content) BETWEEN 1 AND 307200)
);

CREATE TRIGGER trg_profile_pictures_updated_at BEFORE UPDATE ON profile_pictures
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- A new picture is a new row, so this number also tells the browser when to load the picture again.
ALTER TABLE app_users
    ADD COLUMN picture_id BIGINT,
    ADD CONSTRAINT uq_app_users_picture UNIQUE (picture_id),
    ADD CONSTRAINT fk_app_users_picture FOREIGN KEY (picture_id) REFERENCES profile_pictures (id);
