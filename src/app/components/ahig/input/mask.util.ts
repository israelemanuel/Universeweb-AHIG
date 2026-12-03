/**
 * Utilitários puros de formatação e máscaras brasileiras para inputs AHIG.
 */

export type AhigMaskType = 'phone' | 'tel' | 'cpf_cnpj' | 'cpf' | 'cnpj' | 'document' | 'cep';

export function cleanDigits(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '');
}

export function formatPhone(value: string | null | undefined): string {
  const digits = cleanDigits(value).slice(0, 11);
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export function formatCpfCnpj(value: string | null | undefined): string {
  const digits = cleanDigits(value).slice(0, 14);
  if (!digits) return '';
  if (digits.length <= 11) {
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }
  if (digits.length <= 12) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  }
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

export function formatCep(value: string | null | undefined): string {
  const digits = cleanDigits(value).slice(0, 8);
  if (!digits) return '';
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function applyAhigMask(type: AhigMaskType | '', value: string | null | undefined): string {
  const raw = value ?? '';
  if (!raw) return '';
  switch (type) {
    case 'phone':
    case 'tel':
      return formatPhone(raw);
    case 'cpf_cnpj':
    case 'document':
    case 'cpf':
    case 'cnpj':
      return formatCpfCnpj(raw);
    case 'cep':
      return formatCep(raw);
    default:
      return raw;
  }
}
