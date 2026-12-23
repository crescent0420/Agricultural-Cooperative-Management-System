package com.acms.exception;

import com.acms.common.ApiError;
import com.acms.common.ApiException;
import com.acms.common.ApiResponse;
import com.acms.common.Messages;
import com.acms.entity.AppUser;
import com.acms.enums.AuditEventType;
import com.acms.repository.AppUserRepository;
import com.acms.service.AuditLogService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/** Turns every exception into the same ApiResponse envelope, with success = false. */
@RestControllerAdvice
@RequiredArgsConstructor
@Slf4j
public class GlobalExceptionHandler {

    private final AuditLogService auditLogService;
    private final AppUserRepository appUserRepository;

    // 404, 409, 422, 400: all our own exceptions carry their status (see ApiException and its subclasses)
    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiResponse<Void>> handleApiException(ApiException ex, HttpServletRequest request) {
        return build(ex.getStatus(), ex.translated(), request, List.of());
    }

    // 409 about one field of the form (for example a username that is taken)
    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ApiResponse<Void>> handleConflict(ConflictException ex, HttpServletRequest request) {
        List<ApiError.FieldIssue> issues = ex.getField() == null
                ? List.of() : List.of(new ApiError.FieldIssue(ex.getField(), ex.translated()));
        return build(ex.getStatus(), ex.translated(), request, issues);
    }

    // 429: too many wrong passwords. Retry-After is the standard header for "try again in N seconds".
    @ExceptionHandler(TooManyRequestsException.class)
    public ResponseEntity<ApiResponse<Void>> handleTooManyRequests(TooManyRequestsException ex,
                                                                   HttpServletRequest request) {
        return ResponseEntity.status(ex.getStatus())
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.getRetryAfterSeconds()))
                .body(errorBody(ex.getStatus(), ex.translated(), request.getRequestURI(), List.of()));
    }

    // 400: a field failed @Valid (@NotBlank, @Size, ...)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException ex,
                                                              HttpServletRequest request) {
        List<ApiError.FieldIssue> issues = ex.getBindingResult().getFieldErrors().stream()
                .map(fe -> new ApiError.FieldIssue(fe.getField(), Messages.say(fe.getDefaultMessage())))
                .toList();
        return build(HttpStatus.BAD_REQUEST, Messages.say("Validation failed"), request, issues);
    }

    // 413: an uploaded file is over the limit in application.properties
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Void>> handleTooLarge(MaxUploadSizeExceededException ex,
                                                            HttpServletRequest request) {
        return build(HttpStatus.CONTENT_TOO_LARGE, Messages.say("The file is too large. The limit is 300 KB."),
                request, List.of());
    }

    // 400: the JSON body is broken or has the wrong types
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnreadable(HttpMessageNotReadableException ex,
                                                              HttpServletRequest request) {
        log.warn("Unreadable request body on {}: {}", request.getRequestURI(), ex.getMessage());
        return build(HttpStatus.BAD_REQUEST, Messages.say("Malformed or unreadable request body."), request, List.of());
    }

    // 409: the database itself refused (unique or foreign key constraint). Never show the SQL message.
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Void>> handleDataIntegrity(DataIntegrityViolationException ex,
                                                                 HttpServletRequest request) {
        log.warn("Database constraint violation on {}: {}", request.getRequestURI(),
                ex.getMostSpecificCause().getMessage());
        return build(HttpStatus.CONFLICT, Messages.say("The request conflicts with existing data."), request, List.of());
    }

    // 400: a URL or query parameter has the wrong type
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleTypeMismatch(MethodArgumentTypeMismatchException ex,
                                                                HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST,
                Messages.say("Parameter '{0}' has an invalid value.", ex.getName()), request, List.of());
    }

    // 409: another request changed the record concurrently
    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    public ResponseEntity<ApiResponse<Void>> handleOptimisticLock(ObjectOptimisticLockingFailureException ex,
                                                                  HttpServletRequest request) {
        return build(HttpStatus.CONFLICT,
                Messages.say("This record was changed by another request. Reload it and try again."), request, List.of());
    }

    // 403: role, district or ownership check failed
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex,
                                                                HttpServletRequest request) {
        try {
            Long actorUserId = null;
            String actorUsername = null;

            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated() && authentication.getName() != null) {
                try {
                    Long userId = Long.valueOf(authentication.getName());
                    AppUser user = appUserRepository.findById(userId).filter(AppUser::isEnabled).orElse(null);
                    if (user != null) {
                        actorUserId = user.getId();
                        actorUsername = user.getUsername();
                    }
                } catch (NumberFormatException ignored) {
                    // The authenticated principal is not a database user ID.
                }
            }

            String details = request.getMethod() + " " + request.getRequestURI() + " denied";
            if (details.length() > 500) {
                details = details.substring(0, 500);
            }

            auditLogService.record(AuditEventType.ACCESS_DENIED, false, actorUserId, actorUsername,
                    "HTTP_REQUEST", null, details, request.getRemoteAddr());
        } catch (RuntimeException auditException) {
            log.warn("Failed to record access-denied audit event for {} {}",
                    request.getMethod(), request.getRequestURI(), auditException);
        }

        return build(HttpStatus.FORBIDDEN,
                Messages.say("You do not have permission to perform this action."), request, List.of());
    }

    // 401: login failed or the account cannot authenticate
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthentication(AuthenticationException ex,
                                                                  HttpServletRequest request) {
        return build(HttpStatus.UNAUTHORIZED, Messages.say("Invalid username or password."), request, List.of());
    }

    // Everything else
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleAny(Exception ex, HttpServletRequest request) {
        // Spring's own web exceptions (404 unknown URL, 405 wrong method, missing parameter...) know their status.
        if (ex instanceof ErrorResponse errorResponse) {
            HttpStatus status = HttpStatus.resolve(errorResponse.getStatusCode().value());
            if (status != null) {
                return build(status, status.getReasonPhrase(), request, List.of());
            }
        }
        log.error("Unexpected error on {}", request.getRequestURI(), ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, Messages.say("An unexpected error occurred."), request, List.of());
    }

    /** The same error envelope for every case. Also used by SecurityErrorHandlers for 401/403 from the filters. */
    public static ApiResponse<Void> errorBody(HttpStatus status, String message, String path,
                                              List<ApiError.FieldIssue> issues) {
        return ApiResponse.failure(message, new ApiError(status.value(), status.getReasonPhrase(), path, issues));
    }

    private ResponseEntity<ApiResponse<Void>> build(HttpStatus status, String message, HttpServletRequest request,
                                                    List<ApiError.FieldIssue> issues) {
        return ResponseEntity.status(status).body(errorBody(status, message, request.getRequestURI(), issues));
    }
}
