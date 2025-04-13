import type { Route } from "~/../.react-router/types/app/routes/api/webhook/product/update/+types/route";
 
export async function action({request}: Route.ActionArgs) {
  const body = await request.json();
  console.log(body);
  return new Response("ok");
}