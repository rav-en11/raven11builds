// Warranty options configuration
// These can be managed in the settings page

export interface WarrantyOption {
  id: string;
  label: string;
  duration: string; // Human readable duration
  value: string; // Internal value
}

let warrantyOptions = [
  { id: 'no-warranty', label: 'No Warranty', duration: 'No warranty', value: 'no-warranty' },
  { id: '7-days', label: '7 Days', duration: '7 days', value: '7-days' },
  { id: '30-days', label: '30 Days', duration: '30 days', value: '30-days' },
  { id: '3-months', label: '3 Months', duration: '3 months', value: '3-months' },
  { id: '6-months', label: '6 Months', duration: '6 months', value: '6-months' },
  { id: '12-months', label: '12 Months', duration: '1 year', value: '12-months' },
  { id: '18-months', label: '18 Months', duration: '1.5 years', value: '18-months' },
  { id: '24-months', label: '24 Months', duration: '2 years', value: '24-months' },
  { id: '36-months', label: '36 Months', duration: '3 years', value: '36-months' },
];

export const getWarrantyOptions = () => warrantyOptions;

export const addWarrantyOption = (option: WarrantyOption) => {
  if (!warrantyOptions.find(w => w.id === option.id)) {
    warrantyOptions.push(option);
  }
};

export const removeWarrantyOption = (optionId: string) => {
  warrantyOptions = warrantyOptions.filter(option => option.id !== optionId);
};

export const setWarrantyOptions = (newOptions: WarrantyOption[]) => {
  warrantyOptions = newOptions;
};

export function getWarrantyById(id: string): WarrantyOption | undefined {
  return getWarrantyOptions().find(option => option.id === id);
}

export function getWarrantyLabel(warrantyValue: string): string {
  const option = getWarrantyById(warrantyValue);
  return option ? option.label : warrantyValue || 'No warranty';
}