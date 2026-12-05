import { capitalize, year } from "../format";

// A media item written out as a library catalog card: a heading line
// (author, or title when there's no author), then the entry
// "Title / Author. Publisher, Year." and notes such as the ISBN.
export default function CatalogCard({ item }) {
  const heading = item.author ?? item.title;

  const imprint = [item.publisher, item.publication_date && year(item.publication_date)].filter(Boolean).join(", ");

  const notes = [];
  if (item.media_type === "book" && item.isbn) notes.push(`ISBN ${item.isbn}`);
  if (item.media_type === "magazine") {
    notes.push(`Vol. ${item.volume}, no. ${item.issue_number}. Published ${item.frequency}.`);
  }
  notes.push(`${capitalize(item.media_type)}.`);

  return (
    <article className="catalog-card" aria-label={`Catalog card for ${item.title}`}>
      <div className="card-head">
        <span className="card-heading">{heading}</span>
        <span className="card-no">No. {item.media_id}</span>
      </div>
      <p className="card-entry">
        <span className="card-title">{item.title}</span>
        {item.author && <> / {item.author}</>}.{imprint && <> {imprint}.</>}
      </p>
      {notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </article>
  );
}
