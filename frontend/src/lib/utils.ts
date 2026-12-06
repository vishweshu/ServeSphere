/**
 * ============================================================================
 * Source File: frontend/src/lib/utils.ts
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Tailwind CSS class merging helper utility function.
 * ============================================================================
 */

import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
