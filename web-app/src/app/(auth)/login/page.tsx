"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

/* ─────────────────────────────────────────────
   Animated constellation / plexus background
───────────────────────────────────────────── */
function PlexusBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d")!;
        let animId: number;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize);

        const NODE_COUNT = 80;
        const MAX_DIST = 180;
        const nodes = Array.from({ length: NODE_COUNT }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            r: Math.random() * 2.5 + 1,
            bright: Math.random() < 0.12,
        }));

        const draw = () => {
            const W = canvas.width;
            const H = canvas.height;

            ctx.fillStyle = "#0d0520";
            ctx.fillRect(0, 0, W, H);

            const gl1 = ctx.createRadialGradient(W * 0.15, H * 0.5, 0, W * 0.15, H * 0.5, W * 0.55);
            gl1.addColorStop(0, "rgba(100,20,220,0.28)");
            gl1.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = gl1;
            ctx.fillRect(0, 0, W, H);

            const gl2 = ctx.createRadialGradient(W * 0.85, H * 0.5, 0, W * 0.85, H * 0.5, W * 0.5);
            gl2.addColorStop(0, "rgba(160,20,220,0.22)");
            gl2.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = gl2;
            ctx.fillRect(0, 0, W, H);

            for (const n of nodes) {
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > W) n.vx *= -1;
                if (n.y < 0 || n.y > H) n.vy *= -1;
            }

            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < MAX_DIST) {
                        const alpha = (1 - dist / MAX_DIST) * 0.45;
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.strokeStyle = `rgba(150,80,255,${alpha})`;
                        ctx.lineWidth = 0.7;
                        ctx.stroke();
                    }
                }
            }

            for (const n of nodes) {
                if (n.bright) {
                    const starGlow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 10);
                    starGlow.addColorStop(0, "rgba(220,180,255,0.9)");
                    starGlow.addColorStop(0.3, "rgba(160,80,255,0.4)");
                    starGlow.addColorStop(1, "rgba(0,0,0,0)");
                    ctx.fillStyle = starGlow;
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r * 10, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.save();
                    ctx.translate(n.x, n.y);
                    ctx.strokeStyle = "rgba(255,255,255,0.95)";
                    ctx.lineWidth = 1;
                    for (let a = 0; a < 4; a++) {
                        ctx.rotate(Math.PI / 4);
                        ctx.beginPath();
                        ctx.moveTo(0, 0);
                        ctx.lineTo(0, -n.r * 7);
                        ctx.stroke();
                    }
                    ctx.restore();
                } else {
                    const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 3);
                    grad.addColorStop(0, "rgba(200,150,255,0.9)");
                    grad.addColorStop(1, "rgba(0,0,0,0)");
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r * 3, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = "rgba(230,210,255,0.95)";
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            animId = requestAnimationFrame(draw);
        };

        draw();
        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ zIndex: 0 }}
        />
    );
}

/* ─────────────────────────────────────────────
   Professional Lyntra logo (SVG)
───────────────────────────────────────────── */
function ProfessionalLyntraLogo({ width = 240 }: { width?: number }) {
    const height = Math.round(width * 0.68);

    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 420 285"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
        >
            <defs>
                <linearGradient id="lyntraGrad" x1="70" y1="40" x2="350" y2="235" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C23BFF" />
                    <stop offset="52%" stopColor="#36A9FF" />
                    <stop offset="100%" stopColor="#46F08D" />
                </linearGradient>

                <linearGradient id="lyntraTextGrad" x1="60" y1="165" x2="350" y2="235" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C23BFF" />
                    <stop offset="48%" stopColor="#4DA5FF" />
                    <stop offset="100%" stopColor="#49F08D" />
                </linearGradient>

                <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="10" result="blur1" />
                    <feColorMatrix
                        in="blur1"
                        type="matrix"
                        values="1 0 0 0 0
                                0 1 0 0 0
                                0 0 1 0 0
                                0 0 0 1.4 0"
                    />
                </filter>

                <filter id="textGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="8" result="blur2" />
                    <feMerge>
                        <feMergeNode in="blur2" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            <g filter="url(#softGlow)" opacity="0.9">
                <circle cx="210" cy="82" r="54" fill="url(#lyntraGrad)" opacity="0.18" />
            </g>

            <g stroke="url(#lyntraGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="210" cy="82" r="34" />
                <circle cx="210" cy="82" r="16" fill="url(#lyntraGrad)" stroke="none" />

                <path d="M210 48V22" />
                <circle cx="210" cy="14" r="10" fill="#0d0520" />
                <circle cx="210" cy="14" r="10" />

                <path d="M244 82H270" />
                <circle cx="278" cy="82" r="10" fill="#0d0520" />
                <circle cx="278" cy="82" r="10" />

                <path d="M210 116V142" />
                <circle cx="210" cy="150" r="10" fill="#0d0520" />
                <circle cx="210" cy="150" r="10" />

                <path d="M176 82H150" />
                <circle cx="142" cy="82" r="10" fill="#0d0520" />
                <circle cx="142" cy="82" r="10" />

                <path d="M186 58H168V38" />
                <circle cx="168" cy="30" r="10" fill="#0d0520" />
                <circle cx="168" cy="30" r="10" />

                <path d="M234 58H252V38" />
                <circle cx="252" cy="30" r="10" fill="#0d0520" />
                <circle cx="252" cy="30" r="10" />

                <path d="M186 106H168V126" />
                <circle cx="168" cy="134" r="10" fill="#0d0520" />
                <circle cx="168" cy="134" r="10" />

                <path d="M234 106H252V126" />
                <circle cx="252" cy="134" r="10" fill="#0d0520" />
                <circle cx="252" cy="134" r="10" />
            </g>

            <g filter="url(#textGlow)">
                <text
                    x="210"
                    y="226"
                    textAnchor="middle"
                    fill="url(#lyntraTextGrad)"
                    fontSize="78"
                    fontWeight="800"
                    letterSpacing="3"
                    fontFamily="Inter, Arial, sans-serif"
                >
                    LYNTRA
                </text>

                <text
                    x="210"
                    y="264"
                    textAnchor="middle"
                    fill="url(#lyntraTextGrad)"
                    fontSize="28"
                    fontStyle="italic"
                    fontWeight="500"
                    letterSpacing="0.6"
                    fontFamily="Inter, Arial, sans-serif"
                    opacity="0.95"
                >
                    tesorería inteligente
                </text>
            </g>
        </svg>
    );
}

/* ─────────────────────────────────────────────
   Main Login Page
───────────────────────────────────────────── */
export default function LoginPage() {
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            setError("Credenciales inválidas. Revisa tu email y contraseña.");
            setLoading(false);
            return;
        }

        router.push("/");
        router.refresh();
    };

    return (
        <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#0d0520] font-sans">
            <PlexusBackground />

            <div className="relative z-20 w-full max-w-[520px] px-5 flex flex-col items-center">
                <motion.h1
                    initial={{ opacity: 0, y: -18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                    className="mb-6 select-none pointer-events-none text-[68px] md:text-[78px] font-black italic tracking-tighter leading-none"
                    style={{
                        background: "linear-gradient(90deg, #f472b6 0%, #a855f7 35%, #38bdf8 65%, #34d399 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        filter: "drop-shadow(0 0 24px rgba(168,85,247,0.45))",
                    }}
                >
                    LYNTRA
                </motion.h1>

                <motion.div
                    initial={{ opacity: 0, scale: 0.97, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: "easeOut", delay: 0.18 }}
                    className="w-full"
                >
                    <div
                        className="w-full rounded-[36px] border border-white/10 overflow-hidden"
                        style={{
                            background: "linear-gradient(145deg, rgba(42,18,80,0.88) 0%, rgba(15,7,30,0.97) 100%)",
                            backdropFilter: "blur(40px)",
                            boxShadow: "0 30px 70px rgba(0,0,0,0.65), 0 0 0 1px rgba(150,80,255,0.08) inset",
                        }}
                    >
                        <div className="px-10 pt-10 pb-10 md:px-14 md:pt-12 flex flex-col items-center">
                            <div className="mb-7 flex flex-col items-center text-center">
                                <div
                                    className="rounded-[28px] px-5 py-4 flex items-center justify-center"
                                    style={{
                                        background: "linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)",
                                        border: "1px solid rgba(255,255,255,0.07)",
                                        boxShadow: "0 10px 34px rgba(0,0,0,0.34), 0 0 40px rgba(124,58,237,0.12)",
                                    }}
                                >
                                    <ProfessionalLyntraLogo width={220} />
                                </div>
                            </div>

                            <div className="w-full mb-5 text-left">
                                <h3 className="text-[20px] font-bold text-white tracking-tight">
                                    Iniciar sesión
                                </h3>
                            </div>

                            <form onSubmit={handleLogin} className="w-full space-y-5">
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/35 ml-0.5">
                                        Email Corporativo
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="nombre@empresa.com"
                                        required
                                        className="w-full h-[52px] rounded-2xl px-5 text-[14px] text-white placeholder:text-white/15 outline-none transition-all"
                                        style={{
                                            background: "rgba(15,7,30,0.9)",
                                            border: "1px solid rgba(255,255,255,0.10)",
                                        }}
                                        onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(168,85,247,0.7)")}
                                        onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)")}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex justify-between items-center px-0.5">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/35">
                                            Contraseña
                                        </label>
                                        <Link
                                            href="/forgot-password"
                                            className="text-[13px] font-medium transition-colors"
                                            style={{ color: "#d8b4fe" }}
                                        >
                                            ¿Olvidaste tu contraseña?
                                        </Link>
                                    </div>

                                    <input
                                        type="password"
                                        name="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        className="w-full h-[52px] rounded-2xl px-5 text-[14px] text-white placeholder:text-white/15 outline-none transition-all"
                                        style={{
                                            background: "rgba(15,7,30,0.9)",
                                            border: "1px solid rgba(255,255,255,0.10)",
                                        }}
                                        onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(168,85,247,0.7)")}
                                        onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)")}
                                    />
                                </div>

                                <AnimatePresence>
                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="text-[11px] font-bold text-red-400 text-center uppercase tracking-tight"
                                        >
                                            {error}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-[52px] font-black text-[13px] uppercase tracking-[0.22em] rounded-2xl text-white transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                    style={{
                                        background: "linear-gradient(90deg, #6d28d9 0%, #9333ea 100%)",
                                        boxShadow: "0 4px 24px rgba(109,40,217,0.45)",
                                    }}
                                    onMouseEnter={(e) => {
                                        (e.currentTarget as HTMLButtonElement).style.background =
                                            "linear-gradient(90deg, #7c3aed 0%, #a855f7 100%)";
                                    }}
                                    onMouseLeave={(e) => {
                                        (e.currentTarget as HTMLButtonElement).style.background =
                                            "linear-gradient(90deg, #6d28d9 0%, #9333ea 100%)";
                                    }}
                                >
                                    {loading ? (
                                        <Loader2 className="animate-spin h-5 w-5" />
                                    ) : (
                                        "Acceder al Sistema"
                                    )}
                                </Button>
                            </form>

                            <div className="mt-9 text-center">
                                <p className="text-[14px] font-medium" style={{ color: "#d8b4fe" }}>
                                    ¿No tienes acceso?{" "}
                                    <Link
                                        href="#"
                                        className="font-bold text-white hover:underline underline-offset-4 decoration-purple-500"
                                    >
                                        Contacta con tu Administrador
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            <p
                className="absolute bottom-4 text-[10px] uppercase tracking-[0.3em] z-20"
                style={{ color: "rgba(255,255,255,0.18)" }}
            >
                © 2024 LYNTRA OS · Advanced Financial Intelligence
            </p>
        </div>
    );
}