const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_ANNOUNCEMENT_CHARS = 4_000;

interface GroqResponse {
  choices: Array<{
    message: { content: string };
  }>;
}

export async function summarizeAnnouncement(content: string): Promise<string> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  const trimmed = content.trim().slice(0, MAX_ANNOUNCEMENT_CHARS);

  if (!apiKey) {
    throw new Error('Groq API key not configured. Set VITE_GROQ_API_KEY in .env');
  }

  if (!trimmed) {
    throw new Error('Announcement content is empty');
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(GROQ_API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'user',
            content: `Summarize this company announcement in 1-2 sentences: ${trimmed}`,
          },
        ],
        max_tokens: 150,
        temperature: 0.3,
      }),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Groq request timed out. Try again.');
    }
    throw new Error('Network request failed. Check your connection and try again.');
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('Groq API key was rejected. Check VITE_GROQ_API_KEY.');
    }
    if (response.status === 429) {
      throw new Error('Groq rate limit reached. Try again later.');
    }
    throw new Error('Groq could not summarize this announcement. Try again later.');
  }

  const data: GroqResponse = await response.json();
  const summary = data.choices[0]?.message?.content?.trim();
  if (!summary) throw new Error('Received empty summary from API');
  return summary;
}
