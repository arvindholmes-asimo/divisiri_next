import { defineRouteConfig } from "@medusajs/admin-sdk";
import { ListBullet } from "@medusajs/icons";
import { Badge, Button, Container, Drawer, Heading, Input, Select, Table, Text } from "@medusajs/ui";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { filterRows, toRow, type AdminProduct, type Filter, type Row } from "../../lib/product-rows";

// A view only. Nothing on this page changes a product, a price or an approval.

const PAGE = 100;
// Set VITE_STOREFRONT_URL where the admin is built, so product photos can load from the storefront.
const storefront: string = import.meta.env.VITE_STOREFRONT_URL ?? "";

async function fetchRows() {
  const products: AdminProduct[] = [];
  let count = Infinity;
  while (products.length < count) {
    const query = new URLSearchParams({
      limit: String(PAGE),
      offset: String(products.length),
      fields: "id,title,handle,status,thumbnail,metadata,*variants.prices",
    });
    const response = await fetch(`/admin/products?${query}`, { credentials: "include" });
    if (!response.ok) throw new Error(`The product list returned ${response.status}.`);
    const page: { products: AdminProduct[]; count: number } = await response.json();
    if (page.products.length === 0) break;
    products.push(...page.products);
    count = page.count;
  }
  return products.map((product) => toRow(product, storefront));
}

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All products" },
  { value: "no-price", label: "No selling price" },
  { value: "no-precaution", label: "No precaution" },
  { value: "review", label: "Review open or unknown" },
];

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
const money = (value: number | null) =>
  value === null ? <span className="text-ui-fg-muted">Not set</span> : rupees.format(value);

function Photo({ row, size }: { row: Row; size: "small" | "large" }) {
  const box = size === "small" ? "h-10 w-10" : "h-48 w-48";
  if (!row.image) {
    return <div className={`${box} bg-ui-bg-subtle rounded-md`} aria-label="No image" role="img" />;
  }
  return (
    <img
      src={row.image}
      alt={`${row.name} pack`}
      loading="lazy"
      className={`${box} bg-ui-bg-subtle rounded-md object-contain`}
    />
  );
}

function Review({ row }: { row: Row }) {
  if (row.review === "open") return <Badge color="orange">Review open</Badge>;
  if (row.review === "unknown") return <Badge color="orange">Unknown</Badge>;
  return <Badge color="grey">No note recorded</Badge>;
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <Heading level="h3" className="mb-2">{title}</Heading>
      {children}
    </section>
  );
}

const Words = ({ value }: { value: string }) => <Text size="small">{value || "Not recorded"}</Text>;

const Lines = ({ items }: { items: string[] }) =>
  items.length === 0 ? (
    <Words value="" />
  ) : (
    <ul className="txt-small list-disc pl-5">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );

function Particulars({ row, onClose }: { row: Row; onClose: () => void }) {
  return (
    <Drawer open onOpenChange={(open) => !open && onClose()}>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>{row.name}</Drawer.Title>
          <Drawer.Description>{row.tagline}</Drawer.Description>
        </Drawer.Header>
        <Drawer.Body className="overflow-y-auto">
          <div className="mb-6"><Photo row={row} size="large" /></div>
          <Part title="Precautions"><Words value={row.precautions} /></Part>
          <Part title="How to use"><Words value={row.dosage} /></Part>
          <Part title="Product">
            <Words value={[row.category, row.type, row.format, row.pack].filter(Boolean).join(" · ")} />
          </Part>
          <Part title="Claims on pack"><Lines items={row.packClaims} /></Part>
          <Part title="Highlights"><Lines items={row.benefits} /></Part>
          <Part title="Composition">
            <Lines items={row.composition.map((i) => `${i.name}: ${i.amount}${i.rda ? ` (${i.rda})` : ""}`)} />
          </Part>
          <Part title="Ingredients"><Words value={row.ingredients} /></Part>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button asChild>
            <Link to={`/products/${row.id}`}>Open product page</Link>
          </Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer>
  );
}

export default function ProductOverviewPage() {
  const { data, error, isPending, refetch } = useQuery({ queryKey: ["divisiri-product-overview"], queryFn: fetchRows });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Row | null>(null);

  const rows = data ?? [];
  const shown = filterRows(rows, search, filter);
  const total = (value: Filter) => filterRows(rows, "", value).length;

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h1">Product overview</Heading>
        <Text size="small" className="text-ui-fg-subtle mt-1">
          View only. Product text and prices shown here are not confirmed as approved. Running the catalogue
          seed again replaces product names and details edited in the admin.
        </Text>
        {data && (
          <Text size="small" className="mt-2">
            {rows.length} products · {total("no-price")} without a selling price · {total("no-precaution")} without
            a precaution · {total("review")} with a review open or unknown
          </Text>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 px-6 py-4">
        <Input
          type="search"
          aria-label="Search by name or category"
          placeholder="Search name or category"
          className="w-72"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="w-56">
          <Select value={filter} onValueChange={(value) => setFilter(value as Filter)}>
            <Select.Trigger aria-label="Filter products"><Select.Value /></Select.Trigger>
            <Select.Content>
              {filters.map((item) => <Select.Item key={item.value} value={item.value}>{item.label}</Select.Item>)}
            </Select.Content>
          </Select>
        </div>
      </div>
      {isPending && <Text className="px-6 py-8">Loading products…</Text>}
      {error && (
        <div role="alert" className="px-6 py-8">
          <Text className="mb-3">Products could not be loaded. {error.message}</Text>
          <Button variant="secondary" onClick={() => refetch()}>Try again</Button>
        </div>
      )}
      {data && shown.length === 0 && (
        <Text className="px-6 py-8">
          {rows.length === 0 ? "No products yet." : "No products match this search and filter."}
        </Text>
      )}
      {shown.length > 0 && (
        <div className="overflow-x-auto">
          <Table>
            <Table.Header>
              <Table.Row>
                {["Image", "Product", "Category", "MRP", "Selling price", "Precautions", "Review", "Status"].map((heading) => (
                  <Table.HeaderCell key={heading}>{heading}</Table.HeaderCell>
                ))}
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {shown.map((row) => (
                <Table.Row key={row.id}>
                  <Table.Cell><Photo row={row} size="small" /></Table.Cell>
                  <Table.Cell>
                    <button
                      type="button"
                      className="text-ui-fg-interactive txt-compact-small-plus text-left"
                      onClick={() => setSelected(row)}
                    >
                      {row.name}
                    </button>
                  </Table.Cell>
                  <Table.Cell>{row.category}</Table.Cell>
                  <Table.Cell>{money(row.mrpInr)}</Table.Cell>
                  <Table.Cell>{money(row.priceInr)}</Table.Cell>
                  <Table.Cell className="max-w-xs whitespace-normal py-2">
                    {row.precautions || <Badge color="red">Missing</Badge>}
                  </Table.Cell>
                  <Table.Cell><Review row={row} /></Table.Cell>
                  <Table.Cell>{row.status}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
      )}
      {selected && <Particulars row={selected} onClose={() => setSelected(null)} />}
    </Container>
  );
}

export const config = defineRouteConfig({ label: "Product overview", icon: ListBullet });
