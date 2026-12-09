import { siteUrl } from "@/lib/site-url";
// Browser return parameters are untrusted and must never change payment or stock state.
export async function POST() {
  return Response.redirect(`${siteUrl()}/checkout?payment=cancelled`, 303);
}
export const GET = POST;
