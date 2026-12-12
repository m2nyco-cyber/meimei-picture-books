export default async (request, context) => {
  const country = context.geo && context.geo.country && context.geo.country.code;
  if (country === "CN") {
    return new Response("This page is not available in your region.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  return context.next();
};

export const config = { path: "/*" };
