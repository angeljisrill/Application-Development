export async function callGroqAI(messages: { role: string; content: string }[]) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey || apiKey === "gsk_your_key_here") {
    throw new Error("GROQ_API_KEY is not set. Please add your Groq API key to the .env file.");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: messages,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Groq API error: ${error.error?.message || response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
