import { InvoiceTemplate } from './types';
import { minimalTemplate } from './minimal-template';
import { detailedTemplate } from './detailed-template';
import { modernTemplate } from './modern-template';

export const INVOICE_TEMPLATES: InvoiceTemplate[] = [
  minimalTemplate,
  detailedTemplate,
  modernTemplate,
];

export { minimalTemplate, detailedTemplate, modernTemplate };
export type { InvoiceData, InvoiceTemplate, PrintSettings } from './types';