/**
 * LYNTRA OS — Safe Logger
 * 
 * Prevents leaking secrets (keys, tokens, passwords) in logs.
 */

const SECRET_PATTERNS = [
    /key/i,
    /token/i,
    /secret/i,
    /authorization/i,
    /password/i,
    /pwd/i,
    /service_role/i,
    /anon_key/i,
    /ciphertext/i
];

/**
 * Sanitizes a string if it looks like a JWT or a secret.
 */
export function sanitizeSecret(value: string): string {
    if (!value || typeof value !== 'string') return value;

    // Mask JWTs (eyJ...)
    if (value.startsWith('eyJ')) {
        return `[JWT: ${value.substring(0, 10)}...]`;
    }

    // Mask likely keys (long strings)
    if (value.length > 40) {
        return `[SECRET: ${value.substring(0, 4)}...${value.substring(value.length - 4)}]`;
    }

    return '[REDACTED]';
}

/**
 * Recursively sanitizes an object to remove sensitive keys.
 */
export function sanitizeObject(obj: any): any {
    if (!obj || typeof obj !== 'object') return obj;

    if (Array.isArray(obj)) {
        return obj.map(item => sanitizeObject(item));
    }

    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
        if (SECRET_PATTERNS.some(pattern => pattern.test(key))) {
            sanitized[key] = typeof value === 'string' ? sanitizeSecret(value) : '[REDACTED]';
        } else if (typeof value === 'object') {
            sanitized[key] = sanitizeObject(value);
        } else {
            sanitized[key] = value;
        }
    }
    return sanitized;
}

/**
 * Sanitizes an error object.
 */
export function sanitizeError(error: any): any {
    if (!error) return error;
    return {
        message: error.message,
        name: error.name,
        code: error.code,
        // Don't include stack traces in production logs if they might contain secrets
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    };
}

export const safeLog = {
    info(message: string, context?: any) {
        console.log(`[INFO] ${message}`, context ? JSON.stringify(sanitizeObject(context)) : '');
    },
    warn(message: string, context?: any) {
        console.warn(`[WARN] ${message}`, context ? JSON.stringify(sanitizeObject(context)) : '');
    },
    error(message: string, error?: any, context?: any) {
        console.error(
            `[ERROR] ${message}`, 
            error ? JSON.stringify(sanitizeError(error)) : '', 
            context ? JSON.stringify(sanitizeObject(context)) : ''
        );
    }
};
