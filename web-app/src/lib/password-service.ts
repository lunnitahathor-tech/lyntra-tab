import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

export const passwordService = {
    /**
     * Hash a plain text password using bcrypt
     * @param plainPassword - The plain text password to hash
     * @returns Promise<string> - The hashed password
     */
    async hashPassword(plainPassword: string): Promise<string> {
        return bcrypt.hash(plainPassword, SALT_ROUNDS)
    },

    /**
     * Compare a plain text password with a hash
     * @param plainPassword - The plain text password to check
     * @param hash - The stored password hash
     * @returns Promise<boolean> - True if password matches
     */
    async comparePassword(plainPassword: string, hash: string): Promise<boolean> {
        return bcrypt.compare(plainPassword, hash)
    },

    /**
     * Validate password strength
     * @param password - The password to validate
     * @returns Object with isValid and error message
     */
    validatePasswordStrength(password: string): { isValid: boolean; error?: string } {
        if (password.length < 8) {
            return { isValid: false, error: 'Password must be at least 8 characters long' }
        }

        // Optional: Add more complexity requirements
        // const hasUpperCase = /[A-Z]/.test(password)
        // const hasLowerCase = /[a-z]/.test(password)
        // const hasNumbers = /\d/.test(password)
        // const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)

        return { isValid: true }
    }
}
