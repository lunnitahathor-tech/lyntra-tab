import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { DocumentRecord, DocumentStatus } from '@/lib/treasury/contracts/documents';
import { toast } from 'sonner';

export function useDocuments(companyId?: string) {
    const [documents, setDocuments] = useState<DocumentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    const fetchDocuments = useCallback(async () => {
        if (!companyId) return;
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('documents')
                .select(`
                    *,
                    current_version:document_versions!documents_current_version_id_fkey(*)
                `)
                .eq('company_id', companyId)
                .order('updated_at', { ascending: false });

            if (error) throw error;
            setDocuments(data || []);
        } catch (error: any) {
            console.error('Error fetching documents:', error);
            toast.error('Error al cargar documentos');
        } finally {
            setLoading(false);
        }
    }, [companyId, supabase]);

    useEffect(() => {
        fetchDocuments();
    }, [fetchDocuments]);

    return {
        documents,
        loading,
        refresh: fetchDocuments
    };
}
