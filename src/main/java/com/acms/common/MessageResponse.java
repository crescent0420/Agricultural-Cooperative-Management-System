package com.acms.common;

/** A plain English message returned by a service; the controller sends it, translated, as the message of an ApiResponse. */
public record MessageResponse(String message) {
}
