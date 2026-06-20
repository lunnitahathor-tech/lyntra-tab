import { supabaseAdmin } from "@/lib/supabase-admin";
import { resolveEffectiveSetting } from "@/lib/settings";
import { GError } from "@/lib/globals";

export type ConnectivityProtocol = 'SUPABASE_REST' | 'EBICS' | 'HOST_TO_HOST' | 'SWIFT_API';

export interface BankConnectivityProfile {
    id: string;
    bank_name: string;
    protocol: ConnectivityProtocol;
    is_active: boolean;
    credentials_key: string; // Key in Parameter Engine (Sensitive)
    enviroment: 'STAGING' | 'PRODUCTION';
    metadata: Record<string, any>;
}

/**
 * Service to manage and resolve bank communication connectivity.
 * Integrated with Parameter Engine for sensitive credential handling.
 */
export class ConnectivityService {

    /**
     * Retrieves a connectivity profile by ID.
     */
    static async getProfile(profileId: string): Promise<BankConnectivityProfile> {
        const { data, error } = await supabaseAdmin
            .from('eth_bank_connectivity_profiles')
            .select('*')
            .eq('id', profileId)
            .single();

        if (error || !data) throw new GError("Connectivity profile not found");
        return data as BankConnectivityProfile;
    }

    /**
     * Resolves the actual credentials/keys for a profile.
     * ONLY available on the server-side as it accesses sensitive settings.
     */
    static async getSecureConfig(profileId: string) {
        const profile = await this.getProfile(profileId);
        
        // Fetch sensitive credentials from Parameter Engine
        const credentials = await resolveEffectiveSetting<any>(
            profile.credentials_key,
            { }
        );

        if (!credentials) {
            throw new GError(`Sensitive credentials not found for key: ${profile.credentials_key}`);
        }

        return {
            ...profile,
            config: credentials.value
        };
    }

    /**
     * List active profiles for a company.
     */
    static async listActiveProfiles(companyId: string): Promise<BankConnectivityProfile[]> {
        const { data, error } = await supabaseAdmin
            .from('eth_bank_connectivity_profiles')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);

        if (error) throw new GError("Failed to list connectivity profiles");
        return data as BankConnectivityProfile[];
    }
}
