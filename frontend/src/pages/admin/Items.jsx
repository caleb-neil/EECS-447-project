import { Link } from "react-router-dom";
import ItemSearch from "../../components/ItemSearch";

export default function Items() {
  return (
    <>
      <div className="title-row">
        <h1>Items</h1>
        <Link className="button" to="/admin/items/new">
          Add item
        </Link>
      </div>
      <ItemSearch linkBase="/admin/items" staff />
    </>
  );
}
