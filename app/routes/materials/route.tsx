import { Suspense } from "react";
import { Await, Link, Outlet, useActionData } from "react-router";
import { container } from "~/.server/inversify.config";
import type { Route } from "./+types/route";
import { Plus } from "lucide-react";
import MaterialsTable from "~/_shared/materials/MaterialsTable";
import { Button } from "~/components/ui/button";
import { toast } from "sonner";
import { RawMaterialSearcher } from "~/.server/material-stock/application/raw-material/material-searcher";
import { CategorySearcher } from "~/.server/material-stock/application/category/category-searcher";

export function loader() {
  const materialSearcher = container.get<RawMaterialSearcher>(RawMaterialSearcher);
  const categorySearcher = container.get<CategorySearcher>(CategorySearcher);

  return Promise.all([materialSearcher.search(), categorySearcher.search()]).then(
    ([materials, categories]) => {
      const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));
      return materials.map((material) => ({
        ...material,
        categoryName: categoryNameById.get(material.categoryId) ?? "Uncategorised",
      }));
    }
  );
}

export default function MaterialsPage({ loaderData }: Route.ComponentProps) {
  const actionData = useActionData();

  if (actionData)
      toast("Material has been created.");

  return (
    <div>
      <Suspense fallback={<div>Loading...</div>}>
        <Await
          resolve={loaderData}
          errorElement={<div>Error loading materials</div>}
        >
          {(resolvedData) => (
            <div className="mx-auto max-w-6xl space-y-6">
              <header className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight">
                    Raw materials
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Components used to build your products, grouped by category.
                  </p>
                </div>
                <Link to="/materials/create">
                  <Button icon={<Plus size="15" />}>Add material</Button>
                </Link>
              </header>
              <MaterialsTable data={resolvedData} />
            </div>
          )}
        </Await>
      </Suspense>
      <Outlet />
    </div>
  );
}
