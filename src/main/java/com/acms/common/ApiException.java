package com.acms.common;

import org.springframework.http.HttpStatus;

/**
 * Parent of our own business exceptions. Each subclass knows its HTTP status, so the
 * GlobalExceptionHandler needs only ONE method for all of them.
 *   ResourceNotFoundException 404, ConflictException 409, BusinessRuleException 422, BadRequestException 400,
 *   TooManyRequestsException 429
 */
public abstract class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String text;
    private final transient Object[] values;

    /** The English sentence with {0}, {1}... for the values. getMessage() is that sentence filled in, for the logs. */
    protected ApiException(HttpStatus status, String text, Object... values) {
        super(Messages.sayIn("en", text, values));
        this.status = status;
        this.text = text;
        this.values = values;
    }

    /** The sentence for the person who sent the request, in their language. */
    public String translated() {
        return Messages.say(text, values);
    }

    public HttpStatus getStatus() {
        return status;
    }
}
