import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const OG_SIZE = { width: 1200, height: 630 };

let logoDataUrl: Promise<string> | null = null;
function getLogo(): Promise<string> {
  logoDataUrl ??= readFile(join(process.cwd(), 'public', 'hypercodeit.logo.png')).then(
    (buf) => `data:image/png;base64,${buf.toString('base64')}`,
  );
  return logoDataUrl;
}

/** Branded social image, used by /software and as the site default (original logo, unmodified). */
export async function renderSoftwareOgImage({
  eyebrow,
  title,
  subtitle,
  accent = '#25B5FF',
  footer = 'hypercodeit.com/software',
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent?: string;
  footer?: string;
}) {
  const logo = await getLogo();
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #030A14 0%, #071A3A 55%, #0A2A4A 100%)',
          color: '#F4F7FB',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ display: 'flex', background: '#FFFFFF', borderRadius: 16, padding: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={96} height={96} alt="" />
          </div>
          <div style={{ display: 'flex', fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: accent, fontWeight: 700 }}>
            {eyebrow}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', fontSize: 66, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: 'flex', fontSize: 28, lineHeight: 1.4, color: '#A9B9CC', maxWidth: 980 }}>{subtitle}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 24, color: '#8FA3BA' }}>
          <div style={{ display: 'flex' }}>{footer}</div>
          <div style={{ display: 'flex', height: 8, width: 240, borderRadius: 8, background: 'linear-gradient(90deg, #145BFF, #25B5FF, #48B900)' }} />
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
