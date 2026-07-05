import "./globals.css";
import { Providers } from "./providers";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Lyntra Tablón Inteligente",
    description: "Plataforma de gestión financiera y operativa.",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="es" suppressHydrationWarning>
            <body className="bg-background text-foreground antialiased transition-colors duration-300">
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    );
}