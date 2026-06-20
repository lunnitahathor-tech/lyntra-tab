import "./globals.css";
import { Providers } from "./providers";

export const metadata = {
    title: "Lyntra Tesorería Inteligente",
    description: "Enterprise Treasury Intelligence System",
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