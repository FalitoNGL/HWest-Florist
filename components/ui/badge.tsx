import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
    "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-chip border px-2.5 py-0.5 text-xs font-semibold [&>svg]:size-3",
    {
        variants: {
            variant: {
                default: "border-transparent bg-brand text-white",
                secondary: "border-line bg-surface text-ink",
                outline: "border-line bg-white text-ink",
                destructive: "border-transparent bg-red-100 text-red-800",
            },
        },
        defaultVariants: { variant: "secondary" },
    }
);

function Badge({
    className,
    variant,
    asChild = false,
    ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
    const Comp = asChild ? Slot : "span";
    return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
