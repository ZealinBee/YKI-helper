// Structured data for search engines, rendered as a <script> in the page body
// (Next's recommended approach). `<` is escaped so no string in the data can
// close the script tag.

export default function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
