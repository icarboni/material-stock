import { Download } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "~/components/ui/button";

/** Saves the file at a URL. */
export function DownloadButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button asChild variant="outline">
      <a href={href} download>
        <Download aria-hidden /> {children}
      </a>
    </Button>
  );
}
