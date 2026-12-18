import { NextResponse } from 'next/server';
import { runDbHealthCheck } from '@/lib/database-health';
import { getSupabaseServer } from '@/lib/supabase-server';
import { getEmailHealthSummary } from '@/lib/email/config';
import { checkResendDomainStatus } from '@/lib/email/send';

export async function GET(req: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (supabaseUrl && supabaseAnonKey) {
    const authHeader = req.headers.get('Authorization') || '';
    const token = authHeader.replace('Bearer ', '').trim();

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: Missing token' }, { status: 401 });
    }

    const supabaseServer = getSupabaseServer();
    if (!supabaseServer) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    const { data: { user }, error: authError } = await supabaseServer.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: `Unauthorized: ${authError?.message || 'Invalid user'}` }, { status: 401 });
    }

    // Fetch user profile role
    const { data: profile, error: profileError } = await supabaseServer
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 403 });
    }

    if (profile.is_active === false) {
      return NextResponse.json({ error: 'Account is deactivated' }, { status: 403 });
    }

    if (profile.role !== 'Admin' && profile.role !== 'Consultant') {
      return NextResponse.json({ error: 'Forbidden: Admin or Consultant access required' }, { status: 403 });
    }
  }

  try {
    const [report, domainCheck] = await Promise.all([
      runDbHealthCheck(),
      checkResendDomainStatus('hypercodeit.com'),
    ]);
    const emailSummary = getEmailHealthSummary();
    const emailWarnings = [...emailSummary.warnings];
    if (domainCheck.checked && domainCheck.domainFound === false) {
      emailWarnings.push(`Domain "${domainCheck.domain}" was not found in this Resend account.`);
    } else if (domainCheck.checked && domainCheck.domainStatus && domainCheck.domainStatus !== 'verified') {
      emailWarnings.push(`Resend domain "${domainCheck.domain}" status is "${domainCheck.domainStatus}" (must be "verified").`);
    } else if (domainCheck.checked && domainCheck.error) {
      emailWarnings.push(`Resend domain check reported: ${domainCheck.error}`);
    }
    return NextResponse.json({
      ...report,
      email: {
        ...emailSummary,
        domainCheck,
        warnings: emailWarnings,
      },
    });
  } catch (err: any) {
    return NextResponse.json({
      success: false,
      connection: 'red',
      tables: [],
      columns: [],
      rlsRead: [],
      rlsInsert: [],
      errors: { general: err.message || String(err) },
      status: 'unhealthy',
      missingObjects: [],
      warnings: [err.message || String(err)],
      policies: []
    });
  }
}
