import { capitalize, formatDate } from "../format";
import { Availability } from "./ui";

// Read-only details of a media item, including its subtype fields.
export default function ItemFacts({ item }) {
  const rows = [
    ["Type", capitalize(item.media_type)],
    ["Author", item.author],
    ["Publisher", item.publisher],
    ["Published", formatDate(item.publication_date)],
  ];
  if (item.media_type === "book") rows.push(["ISBN", item.isbn]);
  if (item.media_type === "magazine") {
    rows.push(["Volume", item.volume], ["Issue", item.issue_number], ["Frequency", capitalize(item.frequency)]);
  }
  rows.push(["Availability", <Availability key="a" item={item} />]);

  return (
    <dl className="facts">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
