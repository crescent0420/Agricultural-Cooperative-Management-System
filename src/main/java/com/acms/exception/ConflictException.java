package com.acms.exception;

import com.acms.common.ApiException;
import org.springframework.http.HttpStatus;

/** HTTP 409, the request clashes with existing data (duplicate, already enrolled...). */
public class ConflictException extends ApiException {

    /** The request field the conflict is about, or null; the form shows the message beside that field. */
    private final String field;

    public ConflictException(String text, Object... values) {
        this(null, text, values);
    }

    private ConflictException(String field, String text, Object[] values) {
        super(HttpStatus.CONFLICT, text, values);
        this.field = field;
    }

    public static ConflictException onField(String field, String text) {
        return new ConflictException(field, text, new Object[0]);
    }

    public String getField() {
        return field;
    }
}
