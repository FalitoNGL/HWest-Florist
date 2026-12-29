import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-btn px-5 text-base font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 active:scale-[0.97]",
    {
        variants: {
            variant: {
                default: "bg-brand text-white hover:bg-brand-dark shadow-sm hover:shadow-brand",
                outline: "border border-line bg-white text-ink hover:border-ink hover:bg-surface",
                secondary: "bg-surface text-ink hover:bg-[#EFEFEF]",
                ghost: "text-ink hover:bg-surface",
                destructive: "bg-red-600 text-white hover:bg-red-700",
                wa: "bg-wa text-white hover:bg-wa-dark shadow-sm",
                link: "min-h-0 px-0 text-brand underline-offset-4 hover:underline",
            },
            size: {
                default: "h-11 px-5 text-base",
                sm: "min-h-[36px] h-9 px-3.5 text-sm",
                lg: "h-12 px-6 text-base",
                icon: "h-11 w-11 px-0",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

function Button({
    className,
    variant = "default",
    size = "default",
    asChild = false,
    type = "button",
    ...props
}: React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
    }) {
    const Comp = asChild ? Slot : "button";
    return (
        <Comp
            data-slot="button"
            type={asChild ? undefined : type}
            className={cn(buttonVariants({ variant, size, className }))}
            {...props}
        />
    );
}

export { Button, buttonVariants };
