import { Suspense } from "react";
import { Await } from "react-router";
import type { Route } from "./+types/route";
import { container } from "~/.server/inversify.config";
import { MaterialsForVariantSearcher } from "~/.server/material-stock/application/product-materials/materials-for-variant-searcher";
import Modal from "~/components/ui/modal";

export function loader({ params }: Route.LoaderArgs) {
  const app = container.get<MaterialsForVariantSearcher>(
    MaterialsForVariantSearcher
  );
  return app.search(params.variantId);
}

export default function VariantMaterialsModal({
  loaderData,
}: Route.ComponentProps) {
  return (
    <Modal title="Bill of materials">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <Await
          resolve={loaderData}
          errorElement={
            <p className="text-sm text-muted-foreground">
              Couldn't load materials for this variant.
            </p>
          }
        >
          {(materials) =>
            materials.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No materials linked to this variant yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {materials.map((material) => {
                  const low = material.stock <= material.reorderPoint;
                  return (
                    <li
                      key={material.id}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{material.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {material.quantityPerUnit} per unit
                        </p>
                      </div>
                      <span className="flex items-center gap-2">
                        <span className="tabular-nums text-muted-foreground">
                          {material.stock} in stock
                        </span>
                        {low && <span className="badge badge-warning">Reorder</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )
          }
        </Await>
      </Suspense>
    </Modal>
  );
}
