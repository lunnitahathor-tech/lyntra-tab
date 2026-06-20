import { SupabaseClient } from '@supabase/supabase-js'

export type RoutingStrategy =
    'AUTO' |
    'NATIVE_PDF_FILE_INPUT' |
    'NATIVE_IMAGE_VISION' |
    'OCR_THEN_TEXT' |
    'DOCX_TEXT_EXTRACT' |
    'XLSX_TABLE_EXTRACT' |
    'TEXT_PARSE' |
    'UNSUPPORTED';

export interface DocumentRoutingResult {
    strategy: RoutingStrategy;
    schema: any;
    document_type_code: string;
    is_supported: boolean;
    error_message?: string;
}

export interface RoutingContext {
    provider_id: string;
    model_name: string;
    use_ocr: boolean;
    provider_type?: string;
}

export interface FileMetadata {
    fileName: string;
    extension: string;
    mimeType: string;
}

/**
 * Resolves the routing strategy for a given file and assistant configuration.
 * Uses cached configuration if provided to avoid N+1 queries.
 */
export async function resolveDocumentRouting(
    supabase: SupabaseClient,
    ctx: RoutingContext,
    file: FileMetadata,
    cachedConfig?: {
        types: any[],
        formats: any[],
        schemas: any[]
    }
): Promise<DocumentRoutingResult> {
    const { provider_id, model_name, use_ocr, provider_type } = ctx;
    const extension = file.extension.toLowerCase().replace('.', '');

    // =================================================================================
    // STRICT USER RULE IMPLEMENTATION
    // For Native-Capable Providers (Gemini, OpenAI), we enforce the toggle rule directly.
    // Rule 1: check "OCR Enabled" flag.
    // Rule 2: If Gemini/OpenAI, skip DB Schema if override applies.
    // =================================================================================

    const isNativeProvider = provider_type && (
        provider_type === 'GEMINI' ||
        provider_type === 'OPENAI' ||
        provider_type.includes('GOOGLE') // Safety for variant names
    );

    const isPdf = extension === 'pdf' || file.mimeType === 'application/pdf';

    if (isNativeProvider && isPdf) {
        if (use_ocr) {
            console.log(`[AI Routing] Rule Applied: ${provider_type} with OCR=ON -> Force OCR.`);
            // Only need to fetch docType for code return
            // We can fetch typical PDF type or mock it
            return {
                strategy: 'OCR_THEN_TEXT',
                schema: null,
                document_type_code: 'UNKNOWN', // Or fetch properly if needed, but 'UNKNOWN' works for logic
                is_supported: true
            };
        } else {
            console.log(`[AI Routing] Rule Applied: ${provider_type} with OCR=OFF -> Force Native.`);
            return {
                strategy: 'NATIVE_PDF_FILE_INPUT',
                schema: null,
                document_type_code: 'UNKNOWN',
                is_supported: true
            };
        }
    }


    let types = cachedConfig?.types;
    let formats = cachedConfig?.formats;
    let schemas = cachedConfig?.schemas;

    // 1. Fetch Config if not provided
    if (!types || !formats || !schemas) {
        // We fetch specifically for this request if cache not present
        const [tRes, fRes, sRes] = await Promise.all([
            supabase.from('eth_ai_document_types').select('*').eq('is_active', true),
            supabase.from('eth_ai_document_formats').select('*').eq('is_active', true),
            supabase.from('eth_ai_model_document_schemas')
                .select('*')
                .eq('ai_provider_id', provider_id)
                .eq('model_name', model_name)
                .eq('is_active', true)
        ]);

        types = tRes.data || [];
        formats = fRes.data || [];
        schemas = sRes.data || [];
    }

    // 2. Resolve Type & Format
    const formatMatch = formats!.find(f => f.extension?.toLowerCase() === extension);

    // Fallback? If no format match, we check mimeType if needed, but spec said: 
    // "match by extension and/or mime_type". 
    // We'll trust extension first.

    if (!formatMatch) {
        return {
            strategy: 'UNSUPPORTED',
            schema: null,
            document_type_code: 'UNKNOWN',
            is_supported: false,
            error_message: `Unsupported file format: .${extension}`
        };
    }

    const docTypeId = formatMatch.document_type_id;
    const docType = types!.find(t => t.id === docTypeId);
    if (!docType) {
        return {
            strategy: 'UNSUPPORTED',
            schema: null,
            document_type_code: 'UNKNOWN',
            is_supported: false,
            error_message: `Configuration Error: Document type not found for format .${extension}`
        };
    }

    // 3. Look up Schema
    // 3. Look up Schema
    // Priority 1: Exact Match (Type + Format + Model)
    let schema = schemas!.find(s =>
        s.document_type_id === docTypeId &&
        s.document_format_id === formatMatch.id &&
        s.model_name === model_name
    );

    // Priority 2: Exact Match w/ Wildcard Format (Type + Null Format + Model)
    if (!schema) {
        schema = schemas!.find(s =>
            s.document_type_id === docTypeId &&
            s.document_format_id === null &&
            s.model_name === model_name
        );
    }

    // Priority 3: Model Fallback (Type + Format + ANY Model)
    if (!schema) {
        schema = schemas!.find(s =>
            s.document_type_id === docTypeId &&
            s.document_format_id === formatMatch.id
        );
        if (schema) console.log(`[AI Routing] Using Fallback Schema (Source Model: ${schema.model_name}) for ${model_name}`);
    }

    // Priority 4: Model Fallback w/ Wildcard Format (Type + Null Format + ANY Model)
    if (!schema) {
        schema = schemas!.find(s =>
            s.document_type_id === docTypeId &&
            s.document_format_id === null
        );
    }

    if (!schema) {
        // Fallback: If no schema but OCR enabled and is PDF -> Force Text Extraction
        // This solves missing DB configs for providers like Gemini
        if (use_ocr && (extension === 'pdf' || file.mimeType === 'application/pdf')) {
            console.log(`[AI Routing] Missing schema for ${model_name}, but OCR enabled. Defaulting to OCR_THEN_TEXT.`);
            return {
                strategy: 'OCR_THEN_TEXT',
                schema: null,
                document_type_code: docType.code,
                is_supported: true
            };
        }

        // Localized error strings could be handled by caller or here. Returning English defualt.
        return {
            strategy: 'UNSUPPORTED',
            schema: null,
            document_type_code: docType.code,
            is_supported: false,
            error_message: `There is no routing configuration defined for this document type (${docType.name}) and model.`
        };
    }

    const { routing_strategy, request_schema } = schema;

    // 4. Validate Rules (OCR)
    if (routing_strategy === 'OCR_THEN_TEXT') {
        if (!use_ocr) {
            return {
                strategy: 'UNSUPPORTED',
                schema: request_schema,
                document_type_code: docType.code,
                is_supported: false,
                error_message: `OCR is required for this file type but is disabled for this assistant.`
            };
        }
    }

    return {
        strategy: routing_strategy as RoutingStrategy,
        schema: request_schema,
        document_type_code: docType.code,
        is_supported: true
    };
}
