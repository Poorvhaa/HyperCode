/**
 * Server-only storage helpers for requests from the AI Business Consultant.
 * Kept apart from the route so the save path can be tested with a stand-in client.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export interface SavedRow {
  id: string;
  created_at: string;
}

/** Request ids come from the browser; only plain UUID-style values are used in lookups. */
export const REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

/**
 * Returns the conversation for this chat session, creating it when the
 * visitor submits a form before sending any chat message. chat_leads requires
 * a conversation, so a lead is never saved without one.
 */
export async function ensureConversation(db: SupabaseClient, sessionId: string, language: 'en' | 'es'): Promise<string> {
  const find = async (): Promise<string | null> => {
    const { data, error } = await db.from('chat_conversations').select('id').eq('session_id', sessionId).maybeSingle();
    if (error) throw error;
    return (data?.id as string | undefined) ?? null;
  };

  const existing = await find();
  if (existing) return existing;

  const { data, error } = await db
    .from('chat_conversations')
    .insert({ session_id: sessionId, language, updated_at: new Date().toISOString() })
    .select('id')
    .single();
  if (!error && data?.id) return data.id as string;

  // Another request created the same session at the same moment (session_id is unique).
  if (error?.code === '23505') {
    const again = await find();
    if (again) return again;
  }
  throw error ?? new Error('Conversation insert returned no row');
}

/**
 * Finds a request that was already saved: the same request id (a retry after
 * a lost response), or the same contact and interest within the last few
 * minutes (a double submit from another tab).
 */
export async function findSavedRequest(
  db: SupabaseClient,
  { requestId, contactColumn, contact, serviceInterest, windowMs }: {
    requestId?: string;
    contactColumn: 'email' | 'phone';
    contact: string;
    serviceInterest: string;
    windowMs: number;
  },
): Promise<SavedRow | null> {
  if (requestId && REQUEST_ID_PATTERN.test(requestId)) {
    const { data, error } = await db
      .from('chat_leads')
      .select('id, created_at')
      .like('message', `%Request ID: ${requestId}%`)
      .order('created_at', { ascending: false })
      .limit(1);
    if (error) throw error;
    if (data?.[0]) return data[0] as SavedRow;
  }
  if (!contact) return null;
  const { data, error } = await db
    .from('chat_leads')
    .select('id, created_at')
    .eq(contactColumn, contact)
    .eq('service_interest', serviceInterest)
    .gte('created_at', new Date(Date.now() - windowMs).toISOString())
    .order('created_at', { ascending: false })
    .limit(1);
  if (error) throw error;
  return (data?.[0] as SavedRow | undefined) ?? null;
}

/** A readable reference derived from the saved row, so it exists only after a successful save. */
export function referenceFor(prefix: string, row: SavedRow): string {
  const day = new Date(row.created_at).toISOString().slice(2, 10).replace(/-/g, '');
  return `HC-${prefix}-${day}-${String(row.id).replace(/-/g, '').slice(0, 6).toUpperCase()}`;
}
