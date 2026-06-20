
/**
 * LYNTRA OS — Runtime Global Control
 * ---------------------------------
 * This module provides safe access to JavaScript global constructors
 * in environments where TypeScript types are shadowing them.
 */

export const GNumber = (globalThis as any).Number as ((val?: any) => number) & { (val?: any): number; new(val?: any): number; };
export const GDate = (globalThis as any).Date as (new (val?: any) => Date) & { (): string; now(): number; parse(s: string): number; UTC(year: number, month: number, date?: number, hours?: number, minutes?: number, seconds?: number, ms?: number): number; };
export const GMath = (globalThis as any).Math as any;
export const GObject = (globalThis as any).Object as any;
export const GIntl = (globalThis as any).Intl as any;
export const GJSON = (globalThis as any).JSON as any;
export const GPromise = (globalThis as any).Promise as any;
export const GArray = (globalThis as any).Array as any;
export const GError = (globalThis as any).Error as any;

// Global functions
export const GisNaN = (globalThis as any).isNaN as (number: number) => boolean;
export const GisFinite = (globalThis as any).isFinite as (number: number) => boolean;

// Type Aliases (Standard ones are shadowed in some files)
export type GRecord<K extends keyof any, T> = { [P in K]: T };
export type GTypeArray<T> = T[];

// Baseline values for common operations
export const NOW = () => new GDate();
export const TO_NUMBER = (val: any) => GNumber(val || 0);
