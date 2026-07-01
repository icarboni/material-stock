import type { Route } from "~/../.react-router/types/app/routes/index/+types/route";
import { Link } from "react-router";
import {
  Boxes,
  Layers,
  Receipt,
  ShoppingCart,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react";
import { container } from "~/.server/inversify.config";
import { ProductWithVariantsSearcher } from "~/.server/material-stock/application/product/product-with-variant-searcher";
import { RawMaterialSearcher } from "~/.server/material-stock/application/raw-material/material-searcher";
import { CategorySearcher } from "~/.server/material-stock/application/category/category-searcher";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard · Material Stock" },
    { name: "description", content: "Inventory and orders overview" },
  ];
}

export async function loader() {
  const [products, materials, categories, orders] = await Promise.all([
    container
      .get<ProductWithVariantsSearcher>(ProductWithVariantsSearcher)
      .search(),
    container.get<RawMaterialSearcher>(RawMaterialSearcher).search(),
    container.get<CategorySearcher>(CategorySearcher).search(),
    container.get<OrderSearcher>(OrderSearcher).search(),
  ]);

  const variantCount = products.reduce((sum, p) => sum + p.variants.length, 0);

  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const ordersLast7d = orders.filter(
    (o) => new Date(o.createdAt).getTime() >= weekAgo
  );
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const revenueLast7d = ordersLast7d.reduce((sum, o) => sum + o.totalPrice, 0);
  const avgOrderValue = orders.length ? totalRevenue / orders.length : 0;

  const materialsByCategory = categories
    .map((c) => ({
      id: c.id,
      name: c.name,
      tag: c.tag,
      count: materials.filter((m) => m.categoryId === c.id).length,
    }))
    .sort((a, b) => b.count - a.count);

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));
  const materialsToReorder = materials
    .filter((m) => m.stock <= m.reorderPoint)
    .map((m) => ({
      id: m.id,
      name: m.name,
      categoryName: categoryNameById.get(m.categoryId) ?? "Uncategorised",
      stock: m.stock,
      reorderPoint: m.reorderPoint,
    }))
    .sort((a, b) => a.stock - a.reorderPoint - (b.stock - b.reorderPoint));

  const recentOrders = orders.slice(0, 6).map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customer: o.customer.displayName,
    total: o.totalPrice,
    createdAt: new Date(o.createdAt).toISOString(),
    tags: o.tags,
  }));

  return {
    stats: {
      productCount: products.length,
      variantCount,
      materialCount: materials.length,
      categoryCount: categories.length,
      orderCount: orders.length,
      ordersLast7dCount: ordersLast7d.length,
      totalRevenue,
      revenueLast7d,
      avgOrderValue,
    },
    materialsByCategory,
    materialsToReorder,
    recentOrders,
  };
}

const currency = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
});

export default function Home({ loaderData }: Route.ComponentProps) {
  const { stats, materialsByCategory, materialsToReorder, recentOrders } =
    loaderData;
  const maxCategoryCount = Math.max(
    1,
    ...materialsByCategory.map((c) => c.count)
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Inventory, catalogue and orders at a glance.
        </p>
      </header>

      {/* KPI strip: one cohesive panel, not a grid of identical cards. */}
      <div className="grid grid-cols-2 divide-border rounded-xl border border-border bg-card lg:grid-cols-4 lg:divide-x">
        <Kpi
          icon={<Receipt size={16} />}
          label="Revenue"
          value={currency.format(stats.totalRevenue)}
          sub={`${currency.format(stats.revenueLast7d)} last 7 days`}
        />
        <Kpi
          icon={<ShoppingCart size={16} />}
          label="Orders"
          value={String(stats.orderCount)}
          sub={`${stats.ordersLast7dCount} new this week`}
        />
        <Kpi
          icon={<Boxes size={16} />}
          label="Products"
          value={String(stats.productCount)}
          sub={`${stats.variantCount} variants`}
        />
        <Kpi
          icon={<Layers size={16} />}
          label="Raw materials"
          value={String(stats.materialCount)}
          sub={`${stats.categoryCount} categories`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Recent orders */}
        <section className="overflow-hidden rounded-xl border border-border bg-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Recent orders</h2>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all <ArrowUpRight size={13} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              No orders yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center gap-4 px-5 py-3.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{order.customer}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.orderNumber} ·{" "}
                      {dateFmt.format(new Date(order.createdAt))}
                    </p>
                  </div>
                  {order.tags.slice(0, 1).map((tag) => (
                    <span
                      key={tag}
                      className="badge badge-neutral"
                      title={`Shopify order tag: ${tag}`}
                    >
                      {tag}
                    </span>
                  ))}
                  <span className="font-medium tabular-nums">
                    {currency.format(order.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6 lg:col-span-2">
          {/* Materials to reorder */}
          <section className="rounded-xl border border-border bg-card">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <AlertTriangle size={15} className="text-warning" />
              <h2 className="text-sm font-semibold">Materials to reorder</h2>
            </div>
            {materialsToReorder.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                Everything is above its reorder point.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {materialsToReorder.map((material) => (
                  <li
                    key={material.id}
                    className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{material.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {material.categoryName}
                      </p>
                    </div>
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <span className="tabular-nums text-muted-foreground">
                        {material.stock} / {material.reorderPoint}
                      </span>
                      <span className="badge badge-warning">Reorder</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Materials by category */}
          <section className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold">Materials by category</h2>
            </div>
            {materialsByCategory.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                No categories yet.
              </p>
            ) : (
              <ul className="space-y-3 px-5 py-4">
                {materialsByCategory.map((cat) => (
                  <li key={cat.id}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        {cat.name}
                        <span
                          className={
                            cat.tag === "PACKAGING"
                              ? "badge badge-warning"
                              : "badge badge-success"
                          }
                        >
                          {cat.tag.toLowerCase()}
                        </span>
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {cat.count}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${(cat.count / maxCategoryCount) * 100}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="p-5">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="flex size-7 items-center justify-center rounded-md bg-accent text-accent-foreground">
          {icon}
        </span>
        <span className="text-xs font-medium uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}
