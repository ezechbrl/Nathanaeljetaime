import { NextResponse, type NextRequest } from "next/server";
import { trackClick } from "@/lib/server/mail-link";

// Lien d'un e-mail Vigenia : note le clic sur le mail, puis ouvre la page demandée sur le site.
export async function GET(req: NextRequest) {
  const path = await trackClick(req.nextUrl.searchParams);
  return NextResponse.redirect(new URL(path, req.url));
}
