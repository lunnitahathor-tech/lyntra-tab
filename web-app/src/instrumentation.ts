export async function register() {
    if (process.env.NODE_ENV === 'development' || process.env.KANBAN_DEV_BYPASS === 'true') {
        const originalFetch = global.fetch;

        global.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
            const urlString = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

            // Only intercept Supabase calls
            if (urlString.includes('.supabase.co') || urlString.includes('.supabase.com')) {
                const controller = new AbortController();
                // 500ms timeout to prevent hanging when offline
                const timeoutId = setTimeout(() => controller.abort(), 500);

                const mergedInit = {
                    ...init,
                    signal: init?.signal || controller.signal,
                };

                try {
                    const response = await originalFetch(input, mergedInit as RequestInit);
                    clearTimeout(timeoutId);
                    return response;
                } catch (e: any) {
                    clearTimeout(timeoutId);
                    
                    console.warn(`[DEV OFFLINE INTERCEPTOR] Supabase fetch failed or timed out for: ${urlString}`);
                    console.warn(`[DEV OFFLINE INTERCEPTOR] Returning fallback mock response.`);

                    // Mock the Auth endpoint
                    if (urlString.includes('/auth/v1/user') || urlString.includes('/auth/v1/session')) {
                        return new Response(
                            JSON.stringify({
                                user: {
                                    id: 'dev-bypass-id',
                                    email: 'dev@lyntra.com',
                                    app_metadata: {},
                                    user_metadata: {},
                                    aud: 'authenticated',
                                    created_at: new Date().toISOString()
                                }
                            }),
                            {
                                status: 200,
                                headers: { 'Content-Type': 'application/json' }
                            }
                        );
                    }

                    // For PostgREST table queries (e.g. /rest/v1/eth_kanban_boards)
                    // Return an empty array to simulate "0 rows found"
                    // This prevents .select() and .insert() from crashing the server
                    return new Response(
                        JSON.stringify([]),
                        {
                            status: 200,
                            headers: { 'Content-Type': 'application/json' }
                        }
                    );
                }
            }

            // Normal fetch for non-Supabase calls
            return originalFetch(input, init);
        };

        console.log("===================================================");
        console.log("🚀 [LYNTRA OS] Global Offline Dev Interceptor Active");
        console.log("===================================================");
    }
}
