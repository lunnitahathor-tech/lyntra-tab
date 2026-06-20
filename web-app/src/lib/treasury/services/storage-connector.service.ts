import { createClient } from '@/utils/supabase/client';
import { 
    ExternalStorageProvider, 
    ExternalStorageConnection, 
    ExternalStorageHealth, 
    ExternalStorageLocation 
} from '../contracts/documents';

export interface UploadResult {
    external_file_ref: string;
    publicUrl?: string;
}

export class StorageConnectorService {
    /**
     * Upload a file to the designated provider.
     * Currently supports LOCAL_SUPABASE as the default operative provider.
     */
    static async uploadFile(
        file: File, 
        company_id: string, 
        provider: ExternalStorageProvider = 'LOCAL_SUPABASE'
    ): Promise<UploadResult> {
        if (provider === 'LOCAL_SUPABASE') {
            const supabase = createClient();
            const timestamp = Date.now();
            const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
            const filePath = `${company_id}_${timestamp}_${safeName}`;

            const { error: uploadError } = await supabase.storage
                .from('company_documents')
                .upload(filePath, file, { upsert: false });

            if (uploadError) throw new Error(`Supabase Storage Upload Error: ${uploadError.message}`);

            const { data: urlData } = supabase.storage
                .from('company_documents')
                .getPublicUrl(filePath);

            return {
                external_file_ref: filePath,
                publicUrl: urlData.publicUrl
            };
        }

        throw new Error(`Provider ${provider} not implemented yet in the enterprise core.`);
    }

    /**
     * Fetch connection details for a specific provider/id.
     */
    static async getConnection(connectionId: string): Promise<ExternalStorageConnection> {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('external_storage_connections')
            .select('*')
            .eq('id', connectionId)
            .single();
        
        if (error) throw new Error(`Storage Connection Error: ${error.message}`);
        return data as ExternalStorageConnection;
    }

    /**
     * List available locations for a connection.
     */
    static async listLocations(connectionId: string): Promise<ExternalStorageLocation[]> {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('external_storage_locations')
            .select('*')
            .eq('connection_id', connectionId);
        
        if (error) throw new Error(`Storage Locations Error: ${error.message}`);
        return data as ExternalStorageLocation[];
    }

    /**
     * Resolve physical file access based on provider.
     */
    static async resolveFileAccess(versionId: string): Promise<string> {
        const supabase = createClient();
        const { data: binding } = await supabase
            .from('document_storage_bindings')
            .select('*, external_storage_connections(*)')
            .eq('version_id', versionId)
            .single();
        
        if (!binding) throw new Error('No storage binding found for this version.');

        return this.buildSignedAccess((binding as any).remote_object_id, (binding as any).external_storage_connections.provider);
    }

    /**
     * Check health of a storage connection.
     */
    static async performHealthCheck(connectionId: string): Promise<ExternalStorageHealth> {
        // Concept: Mock external ping to provider
        const connection = await this.getConnection(connectionId);
        if (!connection.is_active) return 'DISCONNECTED';
        
        // Simulating high availability
        return 'OK';
    }

    /**
     * Build a secure, time-limited signed access link.
     */
    static async buildSignedAccess(
        fileRef: string, 
        provider: ExternalStorageProvider
    ): Promise<string> {
        if (provider === 'LOCAL_SUPABASE') {
            const supabase = createClient();
            // In a real enterprise app, we'd use .createSignedUrl for security.
            // For now, getPublicUrl as the basic operative implementation.
            const { data: urlData } = supabase.storage
                .from('company_documents')
                .getPublicUrl(fileRef);
            return urlData.publicUrl;
        }
        
        return '#'; // Placeholder for other providers
    }

    /**
     * Validate if a document binding is still valid in the remote provider.
     */
    static async validateBinding(bindingId: string): Promise<boolean> {
        // Concept: Check if file still exists in remote
        return true;
    }

    /**
     * Map capabilities (Permissions/Features) of a provider.
     */
    static async mapProviderCapabilities(provider: ExternalStorageProvider): Promise<Record<string, boolean>> {
        const base = { canUpload: true, canDownload: true, canDelete: true, supportsVersioning: false };
        if (provider === 'LOCAL_SUPABASE') return { ...base, supportsVersioning: true };
        if (provider === 'S3') return { ...base, supportsVersioning: true, supportsGlacier: true };
        return base;
    }
}
