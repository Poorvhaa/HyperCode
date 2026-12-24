import { jsonLd } from '@/lib/seo';

/** Renders one JSON-LD script per schema. Adds nothing visible to the page. */
export function JsonLd({ schemas }: { schemas: readonly object[] }) {
  return (
    <>
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ))}
    </>
  );
}
