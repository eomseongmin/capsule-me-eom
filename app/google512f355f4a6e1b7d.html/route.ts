export function GET() {
  return new Response("google-site-verification: google512f355f4a6e1b7d.html\n", {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
