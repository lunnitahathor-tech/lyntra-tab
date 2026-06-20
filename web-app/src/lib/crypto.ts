/**
 * LYNTRA OS — Crypto Module
 * AES-256-GCM encryption via Web Crypto API (Edge Runtime compatible).
 * Master key loaded from LYNTRA_ENCRYPTION_KEY (32-byte hex string).
 */

const ALGO = 'AES-GCM';
const KEY_LEN = 256;
const IV_LEN = 12; // 96-bit IV for GCM

/** Lazily imports the raw key bytes from the environment variable. */
function getRawKeyBytes(): Uint8Array {
    const hex = process.env.LYNTRA_ENCRYPTION_KEY;
    if (!hex || hex.length !== 64) {
        throw new Error(
            '[Crypto] LYNTRA_ENCRYPTION_KEY must be a 64-character hex string (32 bytes). ' +
            'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
        );
    }
    const bytes = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
        bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
}

/** Derives a CryptoKey from the environment variable key bytes. */
async function getMasterKey(): Promise<CryptoKey> {
    const raw = getRawKeyBytes();
    return crypto.subtle.importKey(
        'raw',
        raw as BufferSource,
        { name: ALGO, length: KEY_LEN },
        false,
        ['encrypt', 'decrypt']
    );
}

/**
 * Encrypts a UTF-8 plaintext string.
 * Returns a base64url string in the format: <iv_b64>.<ciphertext_b64>
 */
export async function encrypt(plaintext: string): Promise<string> {
    const key = await getMasterKey();
    const iv = crypto.getRandomValues(new Uint8Array(IV_LEN));
    const encoded = new TextEncoder().encode(plaintext);

    const ciphertextBuf = await crypto.subtle.encrypt(
        { name: ALGO, iv: iv as BufferSource },
        key,
        encoded
    );

    const ivB64 = bufToBase64Url(iv);
    const ctB64 = bufToBase64Url(new Uint8Array(ciphertextBuf));
    return `${ivB64}.${ctB64}`;
}

/**
 * Decrypts a string produced by `encrypt()`.
 * Expects the format: <iv_b64>.<ciphertext_b64>
 */
export async function decrypt(ciphertext: string): Promise<string> {
    const parts = ciphertext.split('.');
    if (parts.length !== 2) {
        throw new Error('[Crypto] Invalid ciphertext format. Expected <iv>.<ciphertext>');
    }
    const [ivB64, ctB64] = parts;
    const iv = base64UrlToBuf(ivB64);
    const ct = base64UrlToBuf(ctB64);

    const key = await getMasterKey();
    const decrypted = await crypto.subtle.decrypt(
        { name: ALGO, iv: iv as BufferSource },
        key,
        ct as BufferSource
    );

    return new TextDecoder().decode(decrypted);
}

export const cryptoService = {
    encrypt,
    decrypt
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function bufToBase64Url(buf: Uint8Array): string {
    let binary = '';
    for (let i = 0; i < buf.length; i++) {
        binary += String.fromCharCode(buf[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBuf(b64url: string): Uint8Array {
    const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '=='.slice(0, (4 - (b64.length % 4)) % 4);
    const binary = atob(padded);
    const buf = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        buf[i] = binary.charCodeAt(i);
    }
    return buf;
}
