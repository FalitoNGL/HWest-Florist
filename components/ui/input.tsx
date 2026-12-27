import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
    return (
        <input
            type={type}
            data-slot="input"
            className={cn(
                "flex h-11 w-full min-w-0 rounded-btn border border-line bg-white px-3.5 text-base text-ink placeholder:text-subtle transition-colors outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-60 aria-invalid:border-red-600",
                className
            )}
            {...props}
        />
    );
}

export { Input };
