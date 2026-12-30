import { RefreshCw } from "lucide-react";
import { Form, useNavigation } from "react-router";
import { Button } from "~/components/ui/button";

/** Runs the action of the page it is on, which fetches from Shopify. */
export function SyncButton() {
  const isSyncing = useNavigation().formMethod === "POST";
  return (
    <Form method="post">
      <Button disabled={isSyncing}>
        <RefreshCw aria-hidden className={isSyncing ? "animate-spin" : undefined} />
        {isSyncing ? "Syncing…" : "Sync from Shopify"}
      </Button>
    </Form>
  );
}
