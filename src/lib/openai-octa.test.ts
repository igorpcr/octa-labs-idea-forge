import { afterEach, expect, it, vi } from "vitest";
import { octaResponse } from "./openai-octa.server";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const request = { instructions: "Teste", input: "Olá" };
function mockResponse(data: unknown, ok = true) {
  vi.stubEnv("OPENAI_API_KEY", "fake");
  vi.stubEnv("OCTA_OPENAI_MODEL", "example");
  const send = vi.fn().mockResolvedValue({ ok, json: async () => data });
  vi.stubGlobal("fetch", send);
  return send;
}
it("requires credentials and limits input before sending", async () => {
  const send = mockResponse({});
  expect(await octaResponse({ ...request, input: "a".repeat(17000) })).toBeNull();
  vi.stubEnv("OPENAI_API_KEY", "");
  expect(await octaResponse(request)).toBeNull();
  expect(send).not.toHaveBeenCalled();
});
it("returns completed text with storage disabled", async () => {
  const send = mockResponse({
    status: "completed",
    output: [{ type: "message", content: [{ type: "output_text", text: "Olá" }] }],
  });
  expect(await octaResponse(request)).toBe("Olá");
  expect(JSON.parse(send.mock.calls[0]![1].body)).toMatchObject({ store: false, model: "example" });
});
it.each([
  { status: "incomplete" },
  { status: "completed", output: [{ type: "message", content: [{ type: "refusal" }] }] },
])("rejects invalid output", async (data) => {
  mockResponse(data);
  expect(await octaResponse(request)).toBeNull();
});
it("does not retry provider errors", async () => {
  const send = mockResponse({}, false);
  expect(await octaResponse(request)).toBeNull();
  expect(send).toHaveBeenCalledTimes(1);
});
