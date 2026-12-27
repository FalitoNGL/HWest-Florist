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
                    color: "#222222",
                    border: "1px solid #DDDDDD",
                    borderRadius: "12px",
                    fontSize: "15px",
                },
            }}
            {...props}
        />
    );
}
