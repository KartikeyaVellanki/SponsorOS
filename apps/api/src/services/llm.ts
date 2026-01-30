import OpenAI from 'openai';
import { env } from '../config/env';

export type LLMProvider = {
  name: string;
  generate: (prompt: string) => Promise<string>;
};

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

const offlineProposalSummary = (prompt: string) => {
  const title =
    prompt.match(/proposal for (.+?)\.\s*Total/i)?.[1]?.trim() ||
    prompt.match(/for (.+?)\.\s*Total/i)?.[1]?.trim() ||
    'Sponsorship package';
  const total = prompt.match(/Total\s*\$([0-9]+)/i)?.[1]?.trim();
  const lineItemsRaw = (prompt.match(/Line items:\s*(.+)$/i)?.[1]?.trim() || '').replace(
    /[.\s]+$/g,
    '',
  );
  const items = lineItemsRaw
    .split(',')
    .map((s) => s.trim())
    .map((s) => s.replace(/[.\s]+$/g, '').trim())
    .filter(Boolean)
    .slice(0, 6);

  const deliverables = items.length
    ? items.map((item) => `- ${item}`).join('\n')
    : '- Premium placement + integrated mention(s)\n- CTA + tracking link';

  const investment = total ? `$${Number(total).toLocaleString()} (net)` : 'Custom (net)';

  return [
    `SponsorOS Proposal Summary — ${title}`,
    '',
    `Investment: ${investment}`,
    '',
    'Objectives:',
    '- Drive qualified awareness and consideration with a high-intent audience',
    '- Convert interest into measurable actions (trial, signups, retail lift)',
    '',
    'Deliverables:',
    deliverables,
    '',
    'Measurement & reporting:',
    '- Flight report with impressions, CTR, engagement, and brand lift proxy signals',
    '- UTM + conversion tracking support; optional post-campaign ROI snapshot',
    '',
    'Activation ideas:',
    '1) “Challenge + reward” mechanic: audience participation + tracked redemption',
    '2) “Founder POV” integration: short narrative + product proof + CTA',
    '',
    'Next steps:',
    '- Confirm flight window and creative direction',
    '- Approve deliverables + terms, then fund deposit to reserve inventory',
    '',
    '(Offline summary: set OPENAI_API_KEY to enable LLM-generated copy.)',
  ].join('\n');
};

const openAiProvider: LLMProvider = {
  name: 'openai',
  generate: async (prompt) => {
    if (!openai) {
      return offlineProposalSummary(prompt);
    }
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a sponsorship strategist. Return a tight proposal summary plus 2 activation ideas.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 180,
    });
    return response.choices[0]?.message?.content?.trim() || 'Proposal summary unavailable.';
  },
};

const groqProvider: LLMProvider = {
  name: 'groq',
  generate: async (prompt) => `Groq provider not configured. Prompt: ${prompt.slice(0, 140)}...`,
};

const cerebrasProvider: LLMProvider = {
  name: 'cerebras',
  generate: async (prompt) =>
    `Cerebras provider not configured. Prompt: ${prompt.slice(0, 140)}...`,
};

export const llmProviders: Record<string, LLMProvider> = {
  openai: openAiProvider,
  groq: groqProvider,
  cerebras: cerebrasProvider,
};

export const getLLM = () => llmProviders.openai;
