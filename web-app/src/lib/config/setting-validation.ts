/**
 * LYNTRA OS — Config: Setting Validation
 * --------------------------------------
 */

import { SettingDefinition } from "@/contracts/config/settings";

/**
 * Validates a value against its definition (Type and JSON Schema).
 */
export async function validateSettingValue(value: any, definition: SettingDefinition): Promise<{ valid: boolean; error?: string }> {
    // 1. Basic Type Check
    const valueType = Array.isArray(value) ? 'array' : typeof value;
    const expectedType = definition.value_type;

    if (expectedType === 'json') {
        if (typeof value !== 'object' || value === null) return { valid: false, error: "Expected JSON object." };
    } else if (expectedType === 'array') {
        if (!Array.isArray(value)) return { valid: false, error: "Expected array." };
    } else if (expectedType === 'number') {
        if (typeof value !== 'number') return { valid: false, error: "Expected number." };
    } else if (expectedType === 'boolean') {
        if (typeof value !== 'boolean') return { valid: false, error: "Expected boolean." };
    }

    // 2. JSON Schema Validation (Optional)
    if (definition.json_schema && Object.keys(definition.json_schema).length > 0) {
        // Here we could integrate Ajv if needed, for now a placeholder for basic structural checks
        // For Lyntra, the service layer will handle complex validation if strictly required.
    }

    return { valid: true };
}
