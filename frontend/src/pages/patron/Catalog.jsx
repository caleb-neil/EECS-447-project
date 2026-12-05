import ItemSearch from "../../components/ItemSearch";

export default function Catalog() {
  return (
    <>
      <h1>Search the catalog</h1>
      <ItemSearch linkBase="/catalog" />
    </>
  );
}
