export const initialCompany = {
  name: 'Dm Electrical And Plumbing;',
  proprietor: 'Manimaran',
  gstin: '29AAGCD1234Q1ZV',
  address: 'NO:9 SANATHI STREET MAMANDUR\nCHENGALPATTU\nTAMILNADU\nIndia',
  phone: '+91 99444 22110',
  email: 'support@dmep.in',
}

export const initialClient = {
  name: 'Melma School',
  gstin: '33AAACM1234F1Z1',
  address: '1/54.\nCHENGALPATTU\nTamil Nadu\nIndia',
}

export const initialInvoice = {
  type: 'INVOICE',
  invoiceNumber: '001',
  invoiceDate: 'Nov 17, 2025',
  dueDate: 'Nov 20, 2025',
  placeOfSupply: 'Tamil Nadu',
  currency: 'INR',
  currencySymbol: '₹',
  taxLabel: 'IGST (12%)',
  taxRate: '12',
}

export const initialLineItems = [
  {
    description: '1.0 Sq. mm Wire',
    hsn: '',
    qty: '1',
    rate: '100',
    igst: '0',
    cess: '0',
  },
  {
    description: 'Clamp Screw Bend Switch',
    hsn: '',
    qty: '1',
    rate: '24',
    igst: '0',
    cess: '0',
  },
  {
    description: '200W Focus Light',
    hsn: '',
    qty: '5',
    rate: '500',
    igst: '0',
    cess: '0',
  },
]

export const initialQuotation = {
  type: 'QUOTATION',
  quotationNumber: '001',
  quotationDate: 'Nov 17, 2025',
  validUntil: 'Nov 30, 2025',
  placeOfSupply: 'Tamil Nadu',
  currency: 'INR',
  currencySymbol: '₹',
  taxLabel: 'IGST (12%)',
  taxRate: '12',
}

export const initialNotes = 'It was great doing business with you.'
export const initialTerms = 'Please make the payment by the due date.'

export const initialQuotationNotes = 'This quotation is valid for 30 days from the date of issue.'
export const initialQuotationTerms = 'Prices are subject to change without prior notice. Terms and conditions apply.'


