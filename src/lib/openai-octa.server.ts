import { z } from "zod";

const responseSchema = z.object({
  status: z.literal("completed"),
  output: z.array(
    z.object({
      type: z.string(),
      content: z.array(z.object({ type: z.literal("output_text"), text: z.string() })).optional(),
    }),
  ),
});

export async function octaResponse(request: {
  instructions: string;
  input: string | { role: "user"; content: string }[];
  text?: object;
}): Promise<string | null> {
  const key = process.env["OPENAI_API_KEY"]?.trim();
  const model = process.env["OCTA_OPENAI_MODEL"]?.trim();
  if (!key || !model || JSON.stringify(request.input).length > 16000) return null;
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 1800,
        instructions: request.instructions,
        input: request.input,
        text: request.text,
      }),
    });
    if (!response.ok) return null;
    const result = responseSchema.parse(await response.json());
    return (
      result.output
        .filter((item) => item.type === "message")
        .flatMap((item) => item.content?.map((part) => part.text) ?? [])
        .join("\n")
        .trim() || null
    );
  } catch {
    return null;
  }
}
