"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Landmark, 
    ArrowLeft, 
    Building2, 
    ShieldCheck, 
    History, 
    FileText, 
    Users, 
    Settings2, 
    Smartphone, 
    TrendingUp, 
    AlertTriangle,
    CreditCard,
    Wallet,
    ArrowRightLeft,
    Banknote,
    Clock,
    Activity,
    Lock,
    ExternalLink,
    MoreVertical,
    CheckCircle2,
    Box,
    Plus,
    RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function ProductoDetallePage() {
    const { id } = useParams();
    const router = useRouter();
    const [product, setProduct] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchProduct = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/financial/products/${id}`);
            const data = await res.json();
            if (data.success) {
                setProduct(data.data);
            } else {
                toast.error("Instrumento no encontrado");
                router.push("/gobierno-maestros/productos");
            }
        } catch (error) {
            toast.error("Error al conectar con la bóveda");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchProduct();
    }, [id]);

    if (isLoading) return <DetailSkeleton />;
    if (!product) return null;

    const isAccount = product.product_type === 'BANK_ACCOUNT';
    const isLoan = product.product_type === 'LOAN' || product.product_type === 'CREDIT_ACCOUNT';
    const isCard = product.product_type === 'CARD';
    const isGuarantee = product.product_type === 'GUARANTEE';
    const isDeposit = product.product_type === 'DEPOSIT';

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col">
            {/* Header / Hero Section */}
            <header className="p-8 md:p-12 pb-6 border-b border-white/5 bg-white/5 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto space-y-8">
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-6">
                            <Button variant="ghost" onClick={() => router.push("/gobierno-maestros/productos")} className="h-12 w-12 rounded-2xl bg-white/5 text-white/40 hover:text-white">
                                <ArrowLeft size={20} />
                            </Button>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-[#BC13FE] uppercase tracking-[0.4em] mb-1">Nexus Master Inventory</span>
                                <div className="flex items-center gap-3">
                                    <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">{product.alias}</h1>
                                    <div className="h-6 w-px bg-white/10" />
                                    <span className="text-xs font-bold text-white/30 uppercase tracking-widest">{product.nexus_id}</span>
                                </div>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                              <Button variant="outline" className="h-12 px-6 border-white/10 bg-transparent text-white/60 font-black uppercase text-[10px] tracking-widest rounded-2xl">Suspender</Button>
                              <Button className="h-12 px-8 bg-[#BC13FE] text-white font-black uppercase text-[10px] tracking-widest rounded-2xl">Editar Instrumento</Button>
                              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-white/5 text-white/40"><MoreVertical size={20} /></Button>
                         </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                         <StatItem logo={product.entity?.logo_url} label="Entidad Emisora" value={product.entity?.name} />
                         <StatItem icon={Wallet} label="Disponible / Exposición" value={`${(product.meta?.exposure_amount || 0).toLocaleString()} ${product.currency}`} isCurrency />
                         <StatItem icon={Building2} label="Sociedad Propietaria" value={product.company?.name} />
                         <StatItem icon={ShieldCheck} label="Protocolo KYC" value={product.status} isStatus />
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto w-full p-8 md:p-12">
                 <Tabs defaultValue="overview" className="space-y-10">
                      <TabsList className="bg-white/5 border border-white/5 h-14 p-1 rounded-2xl gap-2 inline-flex">
                           <TabsTrigger value="overview" className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-[#BC13FE]">Visión General</TabsTrigger>
                           <TabsTrigger value="audit" className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-[#BC13FE]">Auditoría & Logs</TabsTrigger>
                           <TabsTrigger value="docs" className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-[#BC13FE]">Documentación</TabsTrigger>
                           <TabsTrigger value="signers" className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-[#BC13FE]">Firmantes</TabsTrigger>
                      </TabsList>

                      <TabsContent value="overview">
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                                <div className="md:col-span-2 space-y-8">
                                     <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 space-y-10">
                                          <div className="flex items-center justify-between border-b border-white/5 pb-8">
                                               <div className="space-y-1">
                                                    <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Detalles del Instrumento</h3>
                                                    <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Metadata centralizada</p>
                                               </div>
                                               <Settings2 size={24} className="text-white/20" />
                                          </div>
                                          <div className="grid grid-cols-2 gap-y-10 gap-x-12">
                                               <DetailItem label="Alias en Sistema" value={product.alias} />
                                               <DetailItem label="Tipo Canonical" value={product.product_type} />
                                               <DetailItem label="Divisa Master" value={product.currency} />
                                               <DetailItem label="BIC / SWIFT" value={product.entity?.bic_swift || 'PENDIENTE'} />
                                               <DetailItem label="IBAN / Referencia" value={product.meta?.iban || 'NO ASIGNADO'} />
                                               <DetailItem label="Nivel de Riesgo" value={product.risk_level} color="#BC13FE" />
                                               <DetailItem label="Fecha Apertura" value={product.opening_date || '---'} />
                                               <DetailItem label="Fecha Vencimiento" value={product.expiry_date || 'INDEFINIDO'} />
                                          </div>
                                     </div>

                                     {isAccount && <AccountOverview product={product} onRefresh={fetchProduct} />}
                                     {isLoan && <LoanOverview product={product} onRefresh={fetchProduct} />}
                                     {isCard && <CardOverview product={product} onRefresh={fetchProduct} />}
                                     {isGuarantee && <GuaranteeOverview product={product} onRefresh={fetchProduct} />}
                                     {isDeposit && <DepositOverview product={product} onRefresh={fetchProduct} />}
                                </div>

                                <div className="space-y-10">
                                     <ContextCard icon={Smartphone} title="Nexus Web Connect" desc="Vinculación directa con el portal de la entidad" action="Acceder a Portal Externo" />
                                     <RiskAlert msg="Se requiere actualización de los poderes de firma en los próximos 15 días móviles para evitar la suspensión del instrumento." />
                                     <TechHistory />
                                </div>
                           </div>
                      </TabsContent>

                      <TabsContent value="audit">
                           <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 space-y-6">
                                <div className="flex items-center justify-between border-b border-white/5 pb-8">
                                     <div className="space-y-1">
                                          <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Registro de Trazabilidad</h3>
                                          <p className="text-[#BC13FE] text-[10px] font-black uppercase tracking-[0.4em]">Security Nexus v4.0 Audit Log</p>
                                     </div>
                                     <div className="flex items-center gap-3">
                                          <div className="h-2 w-2 rounded-full bg-emerald-500 pulse" />
                                          <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest italic">Live Connection</span>
                                     </div>
                                </div>
                                <AuditFeed productId={product.id} />
                           </div>
                      </TabsContent>

                      <TabsContent value="docs">
                           <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 space-y-10">
                                <div className="flex items-center justify-between border-b border-white/5 pb-8">
                                     <div className="space-y-1">
                                          <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Bóveda de Documentación</h3>
                                          <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Contratos, condiciones y certificaciones digitalizadas</p>
                                     </div>
                                     <Button className="h-12 px-6 bg-[#BC13FE] text-white font-black uppercase text-[10px] tracking-widest rounded-2xl group">
                                          <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform" /> Subir Documento
                                     </Button>
                                </div>
                                <DocumentsVault productId={product.id} />
                           </div>
                      </TabsContent>

                      <TabsContent value="signers">
                           <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 space-y-10">
                                <div className="flex items-center justify-between border-b border-white/5 pb-8">
                                     <div className="space-y-1">
                                          <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Gobierno de Firmas</h3>
                                          <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Matriz de apoderamientos y límites de disposición</p>
                                     </div>
                                     <Button className="h-12 px-6 bg-[#BC13FE] text-white font-black uppercase text-[10px] tracking-widest rounded-2xl group">
                                          <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform" /> Añadir Apoderado
                                     </Button>
                                </div>
                                <SignatoriesList productId={product.id} currency={product.currency} />
                           </div>
                      </TabsContent>
                 </Tabs>
            </main>

            <style jsx global>{`
                .pulse { animation: pulse 2s infinite; }
                @keyframes pulse { 0% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.5; } 100% { transform: scale(1); opacity: 1; } }
            `}</style>
        </div>
    );
}

// --- Specialized Components ---

function AccountOverview({ product, onRefresh }: { product: any; onRefresh: () => void }) {
    const [isSyncing, setIsSyncing] = useState(false);
    
    const handleSync = async () => {
        setIsSyncing(true);
        try {
            const res = await fetch('/api/financial/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: product.id })
            });
            if ((await res.json()).success) {
                toast.success("Sincronización bancaria completada");
                onRefresh();
            }
        } catch (e) {
            toast.error("Error en la conexión con la red Nexus");
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-10 rounded-[3rem] bg-[#BC13FE]/5 border border-[#BC13FE]/20 space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-[#BC13FE]">
                    <Activity className="h-6 w-6" />
                    <h4 className="text-[13px] font-black uppercase tracking-[0.3em]">Operativa de Cuenta Corriente</h4>
                </div>
                <Button 
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="h-10 px-6 bg-[#BC13FE] text-white font-black uppercase text-[10px] tracking-widest rounded-xl disabled:opacity-50"
                >
                    {isSyncing ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Sincronizar"}
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-6">
                <OverviewCard label="Saldo Última Sincro" value={`${(product.meta?.exposure_amount || 0).toLocaleString()} ${product.currency}`} />
                <OverviewCard label="Sync Status" value={product.meta?.sync_status || 'PENDIENTE'} subIcon={CheckCircle2} />
            </div>
        </motion.div>
    );
}

function LoanOverview({ product, onRefresh }: { product: any; onRefresh: () => void }) {
    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-10 rounded-[3rem] bg-[#00FFCC]/5 border border-[#00FFCC]/20 space-y-6">
            <div className="flex items-center gap-4 text-[#00FFCC]">
                <TrendingUp className="h-6 w-6" />
                <h4 className="text-[13px] font-black uppercase tracking-[0.3em]">Gestión de Deuda y Amortización</h4>
            </div>
            <div className="grid grid-cols-3 gap-6">
                <OverviewCard label="Capital Pendiente" value={`${(product.meta?.exposure_amount || 0).toLocaleString()}€`} />
                <OverviewCard label="Interés (TIN)" value={`${product.meta?.interest_rate || '3.45'}%`} />
                <OverviewCard label="Próxima Cuota" value="N/A" />
            </div>
        </motion.div>
    );
}

function CardOverview({ product }: any) {
    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-10 rounded-[3rem] bg-[#F43F5E]/5 border border-[#F43F5E]/20 space-y-8">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4 text-[#F43F5E]">
                    <CreditCard className="h-6 w-6" />
                    <h4 className="text-[13px] font-black uppercase tracking-[0.3em]">Tarjeta Corporativa</h4>
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 pulse" />
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest italic">Activa</span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-10 items-center">
                <div className="aspect-[1.58/1] rounded-3xl bg-gradient-to-br from-[#1e293b] to-black p-8 flex flex-col justify-between border border-white/10 relative overflow-hidden shadow-2xl">
                     <div className="text-xl font-black text-white tracking-[0.2em]">•••• •••• •••• {product.meta?.card_last4 || '1234'}</div>
                     <div className="flex justify-between items-end">
                         <div className="flex flex-col"><span className="text-[8px] text-white/30 uppercase tracking-widest mb-1">Titular</span><span className="text-[10px] text-white uppercase italic">{product.meta?.card_holder || 'USUARIO LYNTRA'}</span></div>
                         <div className="flex flex-col text-right"><span className="text-[8px] text-white/30 uppercase tracking-widest mb-1">Expiry</span><span className="text-[10px] text-white uppercase italic">{product.meta?.card_expiry || '12/28'}</span></div>
                     </div>
                </div>
                <div className="space-y-6">
                     <div className="space-y-2">
                         <div className="flex justify-between text-[10px] font-black uppercase"><span className="text-white/40">Límite Mensual</span><span className="text-white">{product.meta?.exposure_amount?.toLocaleString()}€</span></div>
                         <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-[#F43F5E] w-[12%]" /></div>
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                         <Button variant="outline" className="h-10 border-white/5 bg-white/5 text-[9px] font-black uppercase tracking-widest rounded-xl">BLOQUEO</Button>
                         <Button variant="outline" className="h-10 border-white/5 bg-white/5 text-[9px] font-black uppercase tracking-widest rounded-xl">LÍMITES</Button>
                     </div>
                </div>
            </div>
        </motion.div>
    );
}

function GuaranteeOverview({ product }: any) {
    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-10 rounded-[3rem] bg-[#3B82F6]/5 border border-[#3B82F6]/20 space-y-8">
            <div className="flex items-center gap-4 text-[#3B82F6]">
                <ShieldCheck className="h-6 w-6" />
                <h4 className="text-[13px] font-black uppercase tracking-[0.3em]">Avales y Garantías</h4>
            </div>
            <div className="grid grid-cols-2 gap-6">
                <OverviewCard label="Beneficiario Legal" value={product.meta?.beneficiary || 'ADMINISTRACIÓN PÚBLICA'} />
                <OverviewCard label="Tasa de Comisión" value={`${product.meta?.commission_rate || '0.25'}%`} />
            </div>
        </motion.div>
    );
}

function DepositOverview({ product }: any) {
    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-10 rounded-[3rem] bg-[#10B981]/5 border border-[#10B981]/20 space-y-8">
            <div className="flex items-center gap-4 text-[#10B981]">
                <TrendingUp className="h-6 w-6" />
                <h4 className="text-[13px] font-black uppercase tracking-[0.3em]">Inversión / Depósito</h4>
            </div>
            <div className="grid grid-cols-3 gap-6">
                <OverviewCard label="Principal Invertido" value={`${product.meta?.exposure_amount?.toLocaleString()} ${product.currency}`} />
                <OverviewCard label="Rentabilidad (TIN)" value={`${product.meta?.interest_rate || '2.85'}%`} />
                <OverviewCard label="Liquidación" value={product.meta?.settlement_period || 'VENCIMIENTO'} />
            </div>
        </motion.div>
    );
}

// --- Tab Components ---

function AuditFeed({ productId }: { productId: string }) {
    const [logs, setLogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const fetchLogs = async () => {
        try { const res = await fetch(`/api/financial/audit?product_id=${productId}`); const data = await res.json(); if (data.success) setLogs(data.data); } catch (e) { console.error(e); } finally { setIsLoading(false); }
    };
    useEffect(() => { fetchLogs(); }, [productId]);
    if (isLoading) return <div className="h-40 bg-white/5 rounded-3xl animate-pulse" />;
    if (logs.length === 0) return <EmptyState icon={Box} text="Sin eventos de auditoría registrados" />;
    return (
        <div className="space-y-4">
             {logs.map((log, i) => (
                  <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} key={log.id} className="flex items-center gap-6 p-6 rounded-3xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group">
                       <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center border", log.severity === 'CRITICAL' ? "bg-orange-500/10 border-orange-500/20 text-orange-500" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500")}>
                            <History size={20} />
                       </div>
                       <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between"><span className="text-[11px] font-black text-white uppercase italic tracking-tighter">{log.event_type}</span><span className="text-[9px] font-black text-white/30 uppercase tracking-widest">{new Date(log.created_at).toLocaleString()}</span></div>
                            <p className="text-[10px] text-white/50 font-black uppercase tracking-[0.2em] line-clamp-1">{log.change_payload?.summary || 'ACTUALIZACIÓN DE PARÁMETROS MAESTROS'}</p>
                       </div>
                       <Button variant="ghost" size="icon" className="h-10 w-10 text-white/20"><ExternalLink size={16} /></Button>
                  </motion.div>
             ))}
        </div>
    );
}

function DocumentsVault({ productId }: { productId: string }) {
    const [docs, setDocs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const fetchDocs = async () => {
        try { const res = await fetch(`/api/financial/documents?product_id=${productId}`); const data = await res.json(); if (data.success) setDocs(data.data); } catch (e) { console.error(e); } finally { setIsLoading(false); }
    };
    useEffect(() => { fetchDocs(); }, [productId]);
    if (isLoading) return <div className="h-40 bg-white/5 rounded-3xl animate-pulse" />;
    if (docs.length === 0) return <EmptyState icon={FileText} text="Sin documentos registrados en la bóveda" />;
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {docs.map((doc, i) => (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} key={doc.id} className="p-6 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-[#BC13FE]/30 transition-all flex items-center justify-between group">
                       <div className="flex items-center gap-5">
                            <div className="h-14 w-14 rounded-2xl bg-[#BC13FE]/10 flex items-center justify-center text-[#BC13FE] border border-[#BC13FE]/20"><FileText size={24} /></div>
                            <div className="flex flex-col">
                                 <span className="text-[13px] font-black text-white uppercase italic tracking-tighter">{doc.attachment?.file_name || 'Contrato Sin Nombre'}</span>
                                 <span className="text-[9px] text-white/30 font-black uppercase tracking-widest">{doc.doc_type} • {(doc.attachment?.file_size / 1024 / 1024).toFixed(2)} MB</span>
                            </div>
                       </div>
                       <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-white/5 text-[#BC13FE] opacity-0 group-hover:opacity-100 transition-opacity"><ExternalLink size={20} /></Button>
                  </motion.div>
             ))}
        </div>
    );
}

function SignatoriesList({ productId, currency }: { productId: string; currency: string }) {
    const [signers, setSigners] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const fetchSigners = async () => {
        try { const res = await fetch(`/api/financial/signatories?product_id=${productId}`); const data = await res.json(); if (data.success) setSigners(data.data); } catch (e) { console.error(e); } finally { setIsLoading(false); }
    };
    useEffect(() => { fetchSigners(); }, [productId]);
    if (isLoading) return <div className="h-40 bg-white/5 rounded-3xl animate-pulse" />;
    if (signers.length === 0) return <EmptyState icon={Users} text="Sin apoderados registrados" />;
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {signers.map((s, i) => (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} key={s.id} className="p-6 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-[#BC13FE]/30 transition-all group">
                       <div className="flex items-center gap-4 mb-6">
                            <div className="h-12 w-12 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-white font-black overflow-hidden">
                                {s.user?.avatar_url ? <img src={s.user.avatar_url} className="h-full w-full object-cover" /> : (s.user?.full_name || 'U').charAt(0)}
                            </div>
                            <div className="flex flex-col"><span className="text-[13px] font-black text-white uppercase italic tracking-tighter">{s.user?.full_name || 'Usuario Externo'}</span><span className="text-[9px] text-[#BC13FE] font-black uppercase tracking-widest">{s.signatory_type}</span></div>
                       </div>
                       <div className="p-4 rounded-2xl bg-slate-950/50 border border-white/5 space-y-1">
                            <span className="text-[8px] font-black text-white/20 uppercase tracking-widest block">Límite Autorizado</span>
                            <span className="text-[14px] font-black text-emerald-500 uppercase italic tracking-tighter">{s.limit_amount ? `${s.limit_amount.toLocaleString()} ${currency}` : 'PODER TOTAL'}</span>
                       </div>
                  </motion.div>
             ))}
        </div>
    );
}

// --- UI Lib ---

function StatItem({ icon: Icon, logo, label, value, isCurrency, isStatus }: any) {
    return (
        <div className="flex items-center gap-5 p-6 rounded-3xl bg-white/5 border border-white/5">
             <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center border p-3 shadow-2xl", Icon ? "bg-white/10 text-white border-white/5" : "bg-white border-white/10")}>
                  {logo ? <img src={logo} className="h-full w-full object-contain" /> : <Icon size={24} />}
             </div>
             <div className="flex flex-col text-left">
                  <span className="text-[9px] font-black text-white/20 uppercase tracking-widest leading-none mb-1">{label}</span>
                  <span className={cn("font-black text-white uppercase italic leading-none whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]", isCurrency ? "text-xl tracking-tighter" : "text-sm italic")}>{value}</span>
             </div>
        </div>
    );
}

function OverviewCard({ label, value, subIcon: Icon }: any) {
    return (
        <div className="p-6 rounded-3xl bg-slate-950/50 border border-white/5 space-y-2">
             <span className="text-[9px] font-black text-white/20 uppercase tracking-widest block">{label}</span>
             <div className="flex items-center gap-2">
                  {Icon && <Icon size={12} className="text-emerald-500" />}
                  <span className="text-[11px] font-black uppercase text-white tracking-widest">{value}</span>
             </div>
        </div>
    );
}

function DetailItem({ label, value, color }: { label: string; value: string; color?: string }) {
    return (
        <div className="flex flex-col space-y-1.5 focus-within:translate-x-1 transition-transform cursor-default">
             <span className="text-[9px] font-black text-white/20 uppercase tracking-widest leading-none">{label}</span>
             <span className="text-lg font-black text-white uppercase italic tracking-tighter leading-none" style={color ? { color } : {}}>{value || '---'}</span>
        </div>
    );
}

function ContextCard({ icon: Icon, title, desc, action }: any) {
    return (
        <div className="p-8 rounded-[3rem] bg-white/5 border border-white/5 flex flex-col items-center text-center space-y-6 group hover:bg-white/10 transition-all">
             <div className="h-24 w-24 rounded-3xl bg-white/10 flex items-center justify-center text-white/20 border border-white/5 group-hover:bg-[#BC13FE]/10 group-hover:text-[#BC13FE] transition-all"><Icon size={40} /></div>
             <div className="space-y-1"><h4 className="text-[14px] font-black text-white uppercase italic tracking-widest">{title}</h4><p className="text-[10px] text-white/30 font-black uppercase tracking-widest">{desc}</p></div>
             <Button className="w-full h-14 bg-white/5 hover:bg-[#BC13FE] text-white border border-white/10 rounded-2xl font-black uppercase text-[11px] tracking-widest transition-all">{action}</Button>
        </div>
    );
}

function RiskAlert({ msg }: { msg: string }) {
    return (
        <div className="p-8 rounded-[3rem] bg-orange-500/5 border border-orange-500/20 space-y-4">
             <div className="flex items-center gap-3 text-orange-500"><AlertTriangle size={18} /><h5 className="text-[11px] font-black uppercase tracking-[0.2em]">Compliance</h5></div>
             <p className="text-[10px] text-orange-500/70 font-black uppercase tracking-widest leading-relaxed">{msg}</p>
        </div>
    );
}

function TechHistory() {
    return (
        <div className="p-8 rounded-[3rem] bg-white/5 border border-white/5 space-y-6">
             <h5 className="text-[11px] font-black text-white/50 uppercase tracking-[0.2em] flex items-center gap-2"><History size={14} /> Historial Técnico</h5>
             <div className="space-y-4">
                  <div className="flex items-center justify-between"><span className="text-[10px] font-black text-white uppercase tracking-widest">Registro Nexus</span><span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Hace 2 días</span></div>
                  <div className="flex items-center justify-between"><span className="text-[10px] font-black text-white uppercase tracking-widest">Validación BIC</span><span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Hace 2 días</span></div>
             </div>
        </div>
    );
}

function EmptyState({ icon: Icon, text }: any) {
    return (
        <div className="h-48 flex flex-col items-center justify-center space-y-4 opacity-30 italic"><Icon size={32} /><p className="text-[10px] font-black uppercase tracking-[0.3em]">{text}</p></div>
    );
}

function PlaceholderTab({ icon: Icon, title, desc }: any) {
    return (
        <div className="h-96 flex flex-col items-center justify-center text-center space-y-6 bg-white/5 border border-white/5 rounded-[3.5rem] border-dashed">
             <div className="h-20 w-20 rounded-3xl bg-white/5 flex items-center justify-center text-white/20 border border-white/10"><Icon size={40} /></div>
             <div className="space-y-1"><h3 className="text-xl font-black text-white uppercase italic tracking-tighter">{title}</h3><p className="text-[10px] text-white/40 font-black uppercase tracking-widest max-w-sm mx-auto">{desc}</p></div>
             <Button variant="outline" className="h-10 px-6 border-white/10 bg-transparent text-white/40 hover:text-white font-black uppercase text-[10px] tracking-widest rounded-xl">Configurar</Button>
        </div>
    );
}

function DetailSkeleton() {
    return (
        <div className="min-h-screen bg-slate-950 p-12 space-y-12">
             <div className="h-32 w-full bg-white/5 rounded-[3rem] animate-pulse" />
             <div className="grid grid-cols-3 gap-12"><div className="col-span-2 h-96 bg-white/5 rounded-[3.5rem] animate-pulse" /><div className="h-96 bg-white/5 rounded-[3.5rem] animate-pulse" /></div>
        </div>
    );
}
