"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Box, 
    Search, 
    Filter, 
    Plus, 
    Download, 
    MoreVertical, 
    Building2, 
    Landmark, 
    Wallet, 
    CreditCard, 
    TrendingUp, 
    History, 
    Activity, 
    Layers, 
    ChevronRight, 
    ArrowUpRight, 
    ArrowDownLeft, 
    Clock, 
    BadgeCheck, 
    ExternalLink,
    SearchCode,
    ShieldAlert,
    RefreshCw,
    ShieldCheck,
    Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table";
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";
import { ProductWizard } from "@/components/financial/ProductWizard";

const PRODUCT_TYPES = [
    { label: 'Cuentas Bancarias', value: 'BANK_ACCOUNT', color: '#10B981' },
    { label: 'Líneas de Crédito', value: 'CREDIT_ACCOUNT', color: '#BC13FE' },
    { label: 'Préstamos L/P', value: 'LOAN', color: '#F59E0B' },
    { label: 'Pólizas Crédito', value: 'CREDIT_POLICY', color: '#3B82F6' },
    { label: 'Leasing / Renting', value: 'LEASING', color: '#6366F1' },
    { label: 'Garantías / Avales', value: 'GUARANTEE', color: '#EC4899' },
    { label: 'Tarjetas Corp.', value: 'CARD', color: '#F43F5E' },
    { label: 'Derivados', value: 'DERIVATIVE', color: '#8B5CF6' }
];

export default function InventarioMaestroPage() {
    const router = useRouter();
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedType, setSelectedType] = useState("all");
    const [isWizardOpen, setIsWizardOpen] = useState(false);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/financial/products");
            const data = await res.json();
            if (data.success) {
                setProducts(data.data);
            } else {
                toast.error("Error al cargar inventario");
            }
        } catch (error) {
            toast.error("Error de red");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string, alias: string) => {
        if (!confirm(`¿Deseas eliminar el producto "${alias}"? Esta acción no se puede deshacer.`)) return;

        try {
            const res = await fetch(`/api/financial/products/${id}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Producto eliminado del inventario");
                fetchProducts();
            } else {
                toast.error("Error al eliminar: " + (data.error || "Desconocido"));
            }
        } catch (error) {
            toast.error("Error de conexión al eliminar");
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.alias.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             p.entity?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             p.company?.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = selectedType === 'all' || p.product_type === selectedType;
        return matchesSearch && matchesType;
    });

    const totalExposure = products.reduce((acc, p) => acc + (p.meta?.exposure_amount || 0), 0);

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-10 space-y-10">
            {/* Header / Hero */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-white/5">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-[#BC13FE]/10 border border-[#BC13FE]/20 flex items-center justify-center text-[#BC13FE]">
                            <Layers size={20} strokeWidth={2.5} />
                        </div>
                        <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter leading-none">
                            Inventario <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#BC13FE] to-white/80">Maestro</span>
                        </h1>
                    </div>
                    <p className="text-white/40 text-[11px] font-black uppercase tracking-[0.4em] italic pl-1">
                        Control unificado de productos, pólizas y activos financieros
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <Button variant="outline" className="h-12 px-6 border-white/10 bg-transparent text-white/40 hover:text-white font-black uppercase text-[10px] tracking-widest group">
                        <Download className="mr-2 h-4 w-4" /> Exportar
                    </Button>
                    <Button 
                        onClick={() => setIsWizardOpen(true)}
                        className="h-12 px-8 bg-[#BC13FE] hover:bg-[#BC13FE]/90 text-white font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-[0_0_20px_rgba(188,19,254,0.3)] transition-all active:scale-95 group"
                    >
                        <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform" /> Registrar Instrumento
                    </Button>
                </div>
            </header>

            {/* Strategic KPI Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                 {[
                    { label: "Exposición Total", value: `${totalExposure.toLocaleString()}€`, icon: TrendingUp, color: "#BC13FE", sub: "+2.4% vs mes ant." },
                    { label: "Productos Activos", value: products.length, icon: Box, color: "#10B981", sub: "Sin bloqueos activos" },
                    { label: "Vencimientos < 30d", value: "3", icon: Clock, color: "#F43F5E", sub: "Actualiza pólizas hoy" },
                    { label: "Riesgo Global", value: "B+", icon: ShieldAlert, color: "#F59E0B", sub: "Rating Consolidado" }
                 ].map((kpi, i) => (
                    <div key={i} className="p-7 p-7 rounded-[2.5rem] bg-white/5 border border-white/5 flex flex-col justify-between h-40 group hover:border-[#BC13FE]/30 transition-all overflow-hidden relative">
                         <div className="absolute top-0 right-0 h-20 w-20 bg-white/5 blur-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                         <div className="flex items-center justify-between relative z-10">
                              <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">{kpi.label}</span>
                              <kpi.icon size={14} style={{ color: kpi.color }} />
                         </div>
                         <div className="relative z-10">
                              <div className="text-3xl font-black text-white uppercase italic tracking-tighter leading-none">{kpi.value}</div>
                              <p className="text-[9px] font-black uppercase tracking-widest mt-2" style={{ color: kpi.color+'80' }}>{kpi.sub}</p>
                         </div>
                    </div>
                 ))}
            </div>

            {/* Advanced Multi-Filter */}
            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-4 flex flex-col md:flex-row items-center gap-4">
                 <div className="flex-1 relative w-full group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 group-focus-within:text-[#BC13FE] transition-colors" />
                    <Input 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="BUSCAR INSTRUMENTO, BANCO O SOCIEDAD..."
                        className="h-14 bg-white/5 border-white/5 rounded-2xl pl-14 text-white font-black uppercase tracking-widest text-[11px] placeholder:text-white/10 focus:border-[#BC13FE] transition-all"
                    />
                 </div>
                 <div className="w-full md:w-64">
                    <Select value={selectedType} onValueChange={setSelectedType}>
                         <SelectTrigger className="h-14 bg-white/5 border-white/5 rounded-2xl text-[11px] font-black uppercase text-white px-6">
                              <SelectValue placeholder="TIPO PRODUCTO" />
                         </SelectTrigger>
                         <SelectContent className="bg-slate-900 border-white/10 text-white font-black uppercase">
                              <SelectItem value="all">TODOS LOS TIPOS</SelectItem>
                              {PRODUCT_TYPES.map(t => (
                                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                              ))}
                         </SelectContent>
                    </Select>
                 </div>
                 <div className="flex items-center gap-2">
                    <Button variant="ghost" className="h-14 w-14 p-0 rounded-2xl bg-white/5 text-white/40 hover:text-white border border-white/5">
                        <Filter size={18} />
                    </Button>
                    <Button variant="ghost" className="h-14 w-14 p-0 rounded-2xl bg-white/5 text-white/40 hover:text-white border border-white/5">
                        <RefreshCw size={18} />
                    </Button>
                 </div>
            </div>

            {/* Main Inventory Table */}
            <div className="bg-white/5 border border-white/10 rounded-[3rem] overflow-hidden">
                <Table>
                    <TableHeader className="bg-white/5">
                        <TableRow className="border-white/5 h-16 hover:bg-transparent">
                            <TableHead className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] pl-8 w-[300px]">Instrumento Financiero</TableHead>
                            <TableHead className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] w-[180px]">Categoría</TableHead>
                            <TableHead className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] w-[200px]">Entidad Emisora</TableHead>
                            <TableHead className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] w-[200px]">Sociedad Propietaria</TableHead>
                            <TableHead className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] text-right">Exposición / Saldo</TableHead>
                            <TableHead className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] text-center w-[150px]">Vencimiento</TableHead>
                            <TableHead className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] pr-8 text-right w-[80px]">Acción</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array(10).fill(0).map((_, i) => (
                                <TableRow key={i} className="border-white/5 animate-pulse">
                                    <TableCell colSpan={7} className="h-16 bg-white/5" />
                                </TableRow>
                            ))
                        ) : filteredProducts.length > 0 ? (
                            filteredProducts.map((p, i) => {
                                const typeInfo = PRODUCT_TYPES.find(t => t.value === p.product_type) || { label: p.product_type, color: '#FFFFFF' };
                                return (
                                    <TableRow key={p.id} className="border-white/5 hover:bg-white/10 transition-all h-20 group">
                                        <TableCell className="pl-8">
                                            <Link href={`/gobierno-maestros/productos/${p.id}`} className="flex items-center gap-4 cursor-pointer">
                                                <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-[#BC13FE] transition-colors">
                                                    <CreditCard size={18} />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-white font-black uppercase text-[12px] tracking-widest italic group-hover:text-[#BC13FE] transition-colors line-clamp-1">{p.alias}</span>
                                                    <span className="text-[9px] text-white/30 font-black uppercase tracking-widest line-clamp-1">NEXUS ID: {p.nexus_id || 'LOCAL-SYNC'}</span>
                                                </div>
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: typeInfo.color }} />
                                                <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">{typeInfo.label}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg bg-white p-1.5 flex items-center justify-center">
                                                    {p.entity?.logo_url ? <img src={p.entity.logo_url} className="h-full w-full object-contain" /> : <Landmark size={12} className="text-slate-400" />}
                                                </div>
                                                <span className="text-[10px] font-black text-white uppercase tracking-tighter truncate max-w-[120px]">{p.entity?.name || 'ENTIDAD?' }</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-white/40">
                                                <Building2 size={12} />
                                                <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[120px]">{p.company?.name || 'GRUPO?' }</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex flex-col items-end">
                                                <span className="text-[14px] font-black text-white uppercase italic tracking-tighter">
                                                    {(p.meta?.exposure_amount || 0).toLocaleString()} <span className="text-[10px] tracking-normal mr-1">{p.currency}</span>
                                                </span>
                                                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">+0.4%</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {p.expiry_date ? (
                                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5">
                                                    <Clock size={10} className="text-fuchsia-500" />
                                                    <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">{new Date(p.expiry_date).toLocaleDateString()}</span>
                                                </div>
                                            ) : (
                                                <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">PERPETUO</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="pr-8 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button 
                                                    variant="ghost" 
                                                    className="h-10 px-4 text-[10px] font-black text-white/40 hover:text-white uppercase tracking-widest group"
                                                    onClick={() => router.push(`/gobierno-maestros/productos/${p.id}`)}
                                                >
                                                    VER <ChevronRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                                                </Button>
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon"
                                                    className="h-10 w-10 rounded-xl bg-white/5 hover:bg-rose-500/20 text-rose-500/50 hover:text-rose-500 transition-colors"
                                                    onClick={() => handleDelete(p.id, p.alias)}
                                                >
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} className="h-64 text-center">
                                    <div className="flex flex-col items-center justify-center space-y-4 opacity-30">
                                        <Box size={48} />
                                        <div className="space-y-1">
                                            <p className="text-lg font-black uppercase italic tracking-tighter">Sin Instrumentos</p>
                                            <p className="text-[10px] font-black uppercase tracking-widest">Inicia el despliegue del inventario maestro.</p>
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination / Context Foot */}
            <div className="flex items-center justify-between pt-4">
                 <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-white/20">
                           <Activity size={12} />
                           <span className="text-[9px] font-black uppercase tracking-widest">Carga RealTime: 44ms</span>
                      </div>
                      <div className="flex items-center gap-2 text-white/20">
                           <ShieldCheck size={12} />
                           <span className="text-[9px] font-black uppercase tracking-widest">Protocolo: ISO-Nexus</span>
                      </div>
                 </div>
                 <div className="flex items-center gap-2">
                    <Button variant="outline" className="h-10 w-10 p-0 rounded-xl border-white/5 bg-white/5 text-white/40">1</Button>
                    <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl text-white/20">2</Button>
                    <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl text-white/20">3</Button>
                 </div>
            </div>

            <AnimatePresence>
                {isWizardOpen && (
                    <ProductWizard 
                        onClose={() => setIsWizardOpen(false)} 
                        onSuccess={() => {
                            fetchProducts();
                            setIsWizardOpen(false);
                            toast.success("Inventario actualizado");
                        }} 
                    />
                )}
            </AnimatePresence>

            <style jsx global>{`
                .italic-font { font-style: italic; }
                .tracking-tighter { letter-spacing: -0.05em; }
            `}</style>
        </div>
    );
}
