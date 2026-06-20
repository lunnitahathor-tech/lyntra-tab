"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface TreasuryContextType {
    selectedRange: string;
    setSelectedRange: (range: string) => void;
    customDate: DateRange | undefined;
    setCustomDate: (range: DateRange | undefined) => void;
    rangeLabels: Record<string, string>;
}

const TreasuryContext = createContext<TreasuryContextType | undefined>(undefined);

export function TreasuryProvider({ children }: { children: ReactNode }) {
    const [selectedRange, setSelectedRange] = useState('Este Mes');
    const [customDate, setCustomDate] = useState<DateRange | undefined>({
        from: new Date(2026, 2, 1),
        to: new Date(2026, 2, 31),
    });

    const rangeLabels: Record<string, string> = {
        'Hoy': '08 Mar 2026 – 08 Mar 2026',
        'Esta Semana': '02 Mar 2026 – 08 Mar 2026',
        'Últimos 30 días': '08 Feb 2026 – 08 Mar 2026',
        'Este Mes': '01 Mar 2026 – 31 Mar 2026',
        'Mes Pasado': '01 Feb 2026 – 28 Feb 2026',
        'Próximos 3 Meses': '01 Mar 2026 – 31 May 2026',
        'Este Año': '01 Ene 2026 – 08 Mar 2026',
        'Personalizado': customDate?.from && customDate?.to
            ? `${format(customDate.from, "dd MMM yyyy", { locale: es })} – ${format(customDate.to, "dd MMM yyyy", { locale: es })}`
            : 'Seleccionar fechas'
    };

    return (
        <TreasuryContext.Provider value={{
            selectedRange,
            setSelectedRange,
            customDate,
            setCustomDate,
            rangeLabels
        }}>
            {children}
        </TreasuryContext.Provider>
    );
}

export function useTreasuryContext() {
    const context = useContext(TreasuryContext);
    if (!context) {
        throw new Error('useTreasuryContext must be used within a TreasuryProvider');
    }
    return context;
}
