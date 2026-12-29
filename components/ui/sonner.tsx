"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
    return (
        <Sonner
            theme="light"
            position="top-center"
            toastOptions={{
                style: {
                    background: "#FFFFFF",
                    color: "#1B1A1A",
                    border: "1px solid #E6D3CE",
                    borderRadius: "12px",
                    fontSize: "15px",
                },
            }}
            {...props}
        />
    );
}
