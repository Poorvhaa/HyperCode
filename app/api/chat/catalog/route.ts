import { NextResponse } from 'next/server';
import { getChatCatalog } from '@/lib/chat/knowledge';

/** Compact software catalog for the AI Business Consultant (public, cacheable). */
export const revalidate = 3600;

export function GET() {
  return NextResponse.json({ categories: getChatCatalog() });
}
