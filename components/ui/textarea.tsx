import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                "flex min-h-[96px] w-full rounded-btn border border-line bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-subtle transition-colors outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-60 aria-invalid:border-red-600",
                className
            )}
            {...props}
        />
    );
}

export { Textarea };
