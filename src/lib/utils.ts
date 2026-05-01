import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatAcademicDate(date: string | Date) {
  return new Date(date).toLocaleDateString('fr-FR', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getStatusColor(status: string) {
  switch (status) {
    case 'delayed': return 'text-red-600 bg-red-50 border-red-200';
    case 'in_progress': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'completed': return 'text-green-600 bg-green-50 border-green-200';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
}

export function translateStatus(status: string) {
  switch (status) {
    case 'delayed': return 'En retard';
    case 'in_progress': return 'En cours';
    case 'completed': return 'Terminé';
    default: return status;
  }
}
