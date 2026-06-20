'use client'

import React, { createContext, useContext, useState, useCallback } from 'react'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastType = 'success' | 'error' | 'info' | 'warning' | 'alert'

interface Toast {
    id: string
    type: ToastType
    message: string
    duration?: number
}

interface ToastContextType {
    toast: (message: string, type?: ToastType, duration?: number) => void
    success: (message: string, duration?: number) => void
    error: (message: string, duration?: number) => void
    info: (message: string, duration?: number) => void
    warning: (message: string, duration?: number) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([])

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, [])

    const addToast = useCallback((message: string, type: ToastType = 'info', duration = 3000) => {
        const id = crypto.randomUUID()
        const normalizedType: ToastType = type === 'alert' ? 'warning' : type
        const newToast = { id, type: normalizedType, message, duration }

        setToasts((prev) => [...prev, newToast])

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id)
            }, duration)
        }
    }, [removeToast])

    const success = (message: string, duration?: number) => addToast(message, 'success', duration)
    const error = (message: string, duration?: number) => addToast(message, 'error', duration)
    const info = (message: string, duration?: number) => addToast(message, 'info', duration)
    const warning = (message: string, duration?: number) => addToast(message, 'warning', duration)

    return (
        <ToastContext.Provider value={{ toast: addToast, success, error, info, warning }}>
            {children}
            <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={cn(
                            "pointer-events-auto flex items-center w-full max-w-sm p-4 rounded-lg shadow-lg border transition-all duration-300 animate-in slide-in-from-right-full",
                            toast.type === 'success' && "bg-white dark:bg-slate-950 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-400",
                            toast.type === 'error' && "bg-white dark:bg-slate-950 border-red-200 dark:border-red-900 text-red-800 dark:text-red-400",
                            toast.type === 'warning' && "bg-white dark:bg-slate-950 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-400",
                            toast.type === 'info' && "bg-white dark:bg-slate-950 border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-400"
                        )}
                    >
                        <div className="flex-shrink-0 mr-3">
                            {toast.type === 'success' && <CheckCircle className="h-5 w-5" />}
                            {toast.type === 'error' && <AlertCircle className="h-5 w-5" />}
                            {toast.type === 'warning' && <AlertTriangle className="h-5 w-5" />}
                            {toast.type === 'info' && <Info className="h-5 w-5" />}
                        </div>
                        <div className="flex-1 text-sm font-medium">{toast.message}</div>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="ml-4 flex-shrink-0 rounded-md p-1 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}

export function useToast() {
    const context = useContext(ToastContext)
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider')
    }
    return context
}
