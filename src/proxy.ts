import { NextResponse, type NextRequest } from "next/server";

export const config = { matcher: "/" };

export function proxy(request: NextRequest) {
  // Next.js also matches root transport paths and /index with this matcher.
  if (request.nextUrl.pathname !== "/") return NextResponse.next();

  const destination = request.nextUrl.clone();
  destination.pathname = "/en";

  // The Proxy redirect retains headers set by next.config.ts.
  return NextResponse.redirect(destination, 308);
}
