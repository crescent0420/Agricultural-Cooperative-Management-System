package com.acms.entity;

import com.acms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * The bytes of one JPEG picture. A table of its own, so that loading an account never loads the picture with it.
 * A row never changes: a new picture is a new row with a new id.
 */
@Entity
@Table(name = "profile_pictures")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProfilePicture extends BaseEntity {

    @Column(name = "content", nullable = false, updatable = false)
    private byte[] content;

    public ProfilePicture(byte[] content) {
        this.content = content;
    }
}
