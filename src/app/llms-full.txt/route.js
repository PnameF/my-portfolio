import { buildLlmsFullTxt, textResponse } from "../lib/llms";

export const revalidate = 86400;

export async function GET() {
  return textResponse(await buildLlmsFullTxt());
}
