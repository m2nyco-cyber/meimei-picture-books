export default async (request, context) => {
  const country = context.geo && context.geo.country && context.geo.country.code;
  if (country === "CN") {
    return new Response("This page is not available in your region.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const url = new URL(request.url);
  const isBookPage = url.pathname === "/books/finding-balance-with-meimei/" ||
    url.pathname === "/books/finding-balance-with-meimei/index.html";
  if (!isBookPage) {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!response.ok || !contentType.includes("text/html")) {
    return response;
  }

  const fallback = response.clone();
  try {
    let html = await response.text();
    const style = `<style>
:focus-visible { outline: 3px solid #145da0 !important; outline-offset: 3px !important; }
.legal-links { margin-top: 18px; font-size: 14px; line-height: 1.8; color: #6f5555; text-align: center; }
.legal-links a { color: #8a3b52; text-decoration: underline; text-underline-offset: 3px; margin: 0 4px; }
.copyright { opacity: 1 !important; color: #6f5555; }
</style>`;
    const nav = `<nav class="legal-links" aria-label="Website information"><a href="../../privacy/">Privacy</a> · <a href="../../terms/">Terms</a> · <a href="../../accessibility/">Accessibility</a> · <a href="https://www.instagram.com/meimeithenewyawker">Contact</a></nav>`;
    html = html.replace("</style>", `${style}</style>`);
    html = html.replaceAll(
      "© 2026 Meimei Picture Books · All rights reserved · 版权所有，未经许可不得转载。</p>",
      `© 2026 Meimei Picture Books · All rights reserved · 版权所有，未经许可不得转载。</p>${nav}`,
    );

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch {
    return fallback;
  }
};

export const config = { path: "/*" };
