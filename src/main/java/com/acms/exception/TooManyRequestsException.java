package com.acms.exception;

import com.acms.common.ApiException;
import org.springframework.http.HttpStatus;

/** HTTP 429, too many attempts in a short time; carries how long to wait. */
public class TooManyRequestsException extends ApiException {

    private final long retryAfterSeconds;

    public TooManyRequestsException(long retryAfterSeconds, String text, Object... values) {
        super(HttpStatus.TOO_MANY_REQUESTS, text, values);
        this.retryAfterSeconds = retryAfterSeconds;
    }

    public long getRetryAfterSeconds() {
        return retryAfterSeconds;
    }
}
