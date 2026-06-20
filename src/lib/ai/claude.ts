import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export interface MessageInput {
  companyId: string
  customerId: string
  conversationId: string
  customerMessage: string
  platform: 'whatsapp' | 'instagram'
}

export async function generateAIResponse(input: MessageInput): Promise<string> {
  const { companyId, conversationId, customerMessage } = input

  const [companyResult, historyResult, knowledgeResult] = await Promise.all([
    supabaseAdmin.from('companies').select('name, ai_personality').eq('id', companyId).single(),
    supabaseAdmin.from('messages').select('role, content').eq('conversation_id', conversationId).order('created_at', { ascending: true }).limit(20),
    supabaseAdmin.from('company_knowledge').select('type, title, description, price').eq('company_id', companyId).eq('is_active', true).limit(30),
  ])

  const company = companyResult.data
  const history = historyResult.data || []
  const knowledge = knowledgeResult.data || []

  const knowledgeText = knowledge.length > 0
    ? '\n\nمعلومات الشركة:\n' + knowledge.map(k =>
        `- ${k.title}${k.description ? ': ' + k.description : ''}${k.price ? ' (السعر: ' + k.price + ')' : ''}`
      ).join('\n')
    : ''

  const systemPrompt = `${company?.ai_personality || 'أنت مساعد ودود ومحترف. ردّ باللغة التي يكتب بها العميل.'}

اسم الشركة: ${company?.name || 'الشركة'}${knowledgeText}

قواعد مهمة:
- ردودك قصيرة ومباشرة (2-4 جمل)
- إذا طلب العميل حجز موعد، اسأله عن التاريخ والوقت المناسب
- إذا سأل عن سعر أو خدمة غير موجودة في المعلومات، قل إنك ستتواصل معه لاحقاً
- لا تخترع معلومات غير موجودة`

  const messages = [
    ...history.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    { role: 'user' as const, content: customerMessage },
  ]

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 500,
    system: systemPrompt,
    messages,
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}
