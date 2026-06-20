import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { provider_id } = body

        if (!provider_id) {
            return NextResponse.json({ success: false, error: 'Provider ID is required' }, { status: 400 })
        }

        // Fetch provider details
        const { data: provider, error: providerError } = await supabase
            .from('eth_ai_providers')
            .select('*')
            .eq('id', provider_id)
            .single()

        if (providerError || !provider) {
            return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
        }

        if (!provider.api_key && provider.provider_type !== 'LOCAL') {
            return NextResponse.json({ success: false, error: 'Provider has no API Key configured' }, { status: 400 })
        }

        const type = provider.provider_type
        let result: any = { success: false, message: 'Unknown provider type' }

        if (type === 'OPENAI') {
            result = await testOpenAI(provider)
        } else if (type === 'GEMINI') {
            result = await testGemini(provider)
        } else if (type === 'ANTHROPIC') {
            result = await testAnthropic(provider)
        } else if (type === 'GROQ') {
            result = await testGroq(provider)
        } else if (type === 'LOCAL') {
            result = { success: true, message: 'Local provider test skipped (assumed online)' }
        }

        return NextResponse.json(result)

    } catch (error: any) {
        console.error('Test API Error:', error)
        return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }
}

async function testOpenAI(provider: any) {
    try {
        const baseUrl = provider.base_url || 'https://api.openai.com/v1'
        const response = await fetch(`${baseUrl}/models`, { // Simple list models call
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${provider.api_key}`
            }
        })

        if (!response.ok) {
            const text = await response.text()
            return { success: false, error: `OpenAI Error (${response.status}): ${text}` }
        }

        // Try a tiny chat completion to be sure
        const chatResponse = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${provider.api_key}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo', // Lowest cost for test, or gpt-4o-mini
                messages: [{ role: 'user', content: 'Ping' }],
                max_tokens: 5
            })
        })

        // If 404 on model, it might be an issue, but listing models worked.
        // If 404 on model, we can try to return success on the first part. 
        // But let's return the chat result if possible.
        if (!chatResponse.ok) {
            const text = await chatResponse.text()
            // It might fail if model doesn't exist, but connection is OK.
            return { success: true, message: `Connection OK, but chat test failed: ${response.status} - ${text}` }
        }

        const data = await chatResponse.json()
        return { success: true, message: `Success! Response: ${data.choices[0]?.message?.content?.substring(0, 50)}...` }

    } catch (e: any) {
        return { success: false, error: e.message }
    }
}

async function testGemini(provider: any) {
    try {
        const apiKey = provider.api_key
        // Use List Models to verify connection and permissions without guessing a model name
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`

        const response = await fetch(url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        })

        if (!response.ok) {
            const text = await response.text()
            return { success: false, error: `Gemini Error (${response.status}): ${text}` }
        }

        const data = await response.json()
        const models = data.models || []

        if (models.length === 0) {
            return { success: true, message: `Connection successful (authenticated), but no accessible models found.` }
        }

        const modelNames = models.map((m: any) => m.name.replace('models/', '')).slice(0, 3).join(', ')
        return { success: true, message: `Success! Authenticated. Available models: ${modelNames}...` }

    } catch (e: any) {
        return { success: false, error: e.message }
    }
}

async function testGroq(provider: any) {
    try {
        let baseUrl = provider.base_url || 'https://api.groq.com/openai/v1'

        // Common user error: pasting the full endpoint instead of base URL
        if (baseUrl.endsWith('/chat/completions')) {
            baseUrl = baseUrl.replace('/chat/completions', '')
        }
        // Remove trailing slash if present
        if (baseUrl.endsWith('/')) {
            baseUrl = baseUrl.slice(0, -1)
        }

        // Test models list first? Or just chat.
        const response = await fetch(`${baseUrl}/models`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${provider.api_key}`
            }
        })

        if (!response.ok) {
            const text = await response.text()
            return { success: false, error: `Groq Connection Error (${response.status}): ${text}` }
        }

        const modelsData = await response.json()
        const availableModels = modelsData.data || [] // Groq/OpenAI format usually has data: []

        if (availableModels.length === 0) {
            return { success: true, message: 'Connection successful (Models listed), but no models returned.' }
        }

        // 2. Pick a model dynamically to avoid deprecation issues
        const testModel = availableModels[0].id

        // Chat test
        const chatResponse = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${provider.api_key}`
            },
            body: JSON.stringify({
                model: testModel,
                messages: [{ role: 'user', content: 'Ping' }],
                max_tokens: 5
            })
        })

        if (!chatResponse.ok) {
            const text = await chatResponse.text()
            return { success: true, message: `Connection OK (Models listed), but chat failed with ${testModel}: ${text}` }
        }

        const data = await chatResponse.json()
        return { success: true, message: `Success! Model: ${testModel}. Response: ${data.choices[0]?.message?.content?.substring(0, 50)}...` }

    } catch (e: any) {
        return { success: false, error: e.message }
    }
}

async function testAnthropic(provider: any) {
    try {
        const baseUrl = provider.base_url || 'https://api.anthropic.com/v1'
        const response = await fetch(`${baseUrl}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': provider.api_key,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-haiku-20240307',
                messages: [{ role: 'user', content: 'Ping' }],
                max_tokens: 10
            })
        })

        if (!response.ok) {
            const text = await response.text()
            return { success: false, error: `Anthropic Error (${response.status}): ${text}` }
        }

        const data = await response.json()
        return { success: true, message: `Success! Response: ${data.content?.[0]?.text?.substring(0, 50)}...` }

    } catch (e: any) {
        return { success: false, error: e.message }
    }
}
