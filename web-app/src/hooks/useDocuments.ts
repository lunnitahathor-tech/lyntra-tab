import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export interface Attachment {
    id: string;
    file_name: string;
    file_type: string;
    file_size: number;
    created_at: string;
    company_id: string;
    // adding metadata if needed
}

export function useDocuments() {
    const { data, error, isLoading, mutate } = useSWR<Attachment[]>(
        "/api/attachments",
        fetcher
    );

    return {
        documents: data || [],
        isLoading,
        error,
        refresh: mutate
    };
}
