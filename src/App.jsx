import { useMemo, useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import dmLogo from './assets/dm-logo.svg'
import './App.css'

const initialCompany = {
  name: 'Dm Electrical And Plumbing;',
  proprietor: 'Manimaran',
  gstin: '29AAGCD1234Q1ZV',
  address: 'NO:9 SANATHI STREET MAMANDUR\nCHENGALPATTU\nTAMILNADU\nIndia',
  phone: '+91 99444 22110',
  email: 'support@dmep.in',
}

const initialClient = {
  name: 'Melma School',
  gstin: '33AAACM1234F1Z1',
  address: '1/54.\nCHENGALPATTU\nTamil Nadu\nIndia',
}

const initialInvoice = {
  type: 'TAX INVOICE',
  invoiceNumber: '001',
  invoiceDate: 'Nov 17, 2025',
  dueDate: 'Nov 20, 2025',
  placeOfSupply: 'Tamil Nadu',
  currency: 'INR',
  currencySymbol: '₹',
  taxLabel: 'IGST (12%)',
  taxRate: '12',
}

const initialLineItems = [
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

const splitLines = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

function App() {
  const [company, setCompany] = useState(initialCompany)
  const [client, setClient] = useState(initialClient)
  const [invoice, setInvoice] = useState(initialInvoice)
  const [lineItems, setLineItems] = useState(initialLineItems)
  const [notes, setNotes] = useState('It was great doing business with you.')
  const [terms, setTerms] = useState('Please make the payment by the due date.')
  const [paymentGateway, setPaymentGateway] = useState('')
  const [logo, setLogo] = useState(dmLogo)

  const previewRef = useRef(null)

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: (invoice.currency || 'INR').toUpperCase(),
        minimumFractionDigits: 2,
      }),
    [invoice.currency],
  )

  const totals = useMemo(() => {
    const result = lineItems.reduce(
      (acc, item) => {
        const qty = parseFloat(item.qty) || 0
        const rate = parseFloat(item.rate) || 0
        const igst = parseFloat(item.igst) || 0
        const cess = parseFloat(item.cess) || 0
        acc.subtotal += qty * rate
        acc.igstTotal += igst
        acc.cessTotal += cess
        return acc
      },
      { subtotal: 0, igstTotal: 0, cessTotal: 0 },
    )

    return { ...result, grandTotal: result.subtotal + result.igstTotal + result.cessTotal }
  }, [lineItems])

  const handleCompanyChange = (field) => (event) => {
    const value = event.target.value
    setCompany((prev) => ({ ...prev, [field]: value }))
  }

  const handleClientChange = (field) => (event) => {
    const value = event.target.value
    setClient((prev) => ({ ...prev, [field]: value }))
  }

  const handleInvoiceChange = (field) => (event) => {
    const value = event.target.value
    setInvoice((prev) => ({ ...prev, [field]: value }))
  }

  const handleLineItemChange = (index, field, value) => {
    setLineItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item
        return { ...item, [field]: value }
      }),
    )
  }

  const addLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      { description: '', hsn: '', qty: '1', rate: '0', igst: '0', cess: '0' },
    ])
  }

  const removeLineItem = (index) => {
    setLineItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      setLogo(e.target?.result?.toString() ?? '')
    }
    reader.readAsDataURL(file)
  }

  const resetLogo = () => {
    setLogo(dmLogo)
  }

  const generatePdf = async () => {
    if (!previewRef.current) return
    const canvas = await html2canvas(previewRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const imgHeight = (canvas.height * pdfWidth) / canvas.width

    let heightLeft = imgHeight
    let position = 0

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight)
    heightLeft -= pdfHeight

    while (heightLeft > 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight)
      heightLeft -= pdfHeight
    }

    pdf.save(`${invoice.invoiceNumber || 'invoice'}.pdf`)
  }

  const companyAddressLines = splitLines(company.address)
  const clientAddressLines = splitLines(client.address)

  return (
    <div className="page-grid">
      <section className="controls-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Configure invoice</p>
            <h2>Input data</h2>
          </div>
          <button className="btn primary" type="button" onClick={generatePdf}>
            Generate PDF
          </button>
        </div>

        <div className="form-card">
          <h3>Branding & company</h3>
          <label className="field">
            Company name
            <input value={company.name} onChange={handleCompanyChange('name')} />
          </label>
          <label className="field">
            Proprietor / Contact
            <input value={company.proprietor} onChange={handleCompanyChange('proprietor')} />
          </label>
          <label className="field">
            Company GSTIN
            <input value={company.gstin} onChange={handleCompanyChange('gstin')} />
          </label>
          <label className="field">
            Address (one per line)
            <textarea value={company.address} onChange={handleCompanyChange('address')} />
          </label>
          <div className="grid-two">
            <label className="field">
              Phone
              <input value={company.phone} onChange={handleCompanyChange('phone')} />
            </label>
            <label className="field">
              Email
              <input value={company.email} onChange={handleCompanyChange('email')} />
            </label>
          </div>
          <label className="field">
            Logo upload
            <input type="file" accept="image/*" onChange={handleLogoUpload} />
          </label>
          <button type="button" className="text-link" onClick={resetLogo}>
            Use brand logo
          </button>
        </div>

        <div className="form-card">
          <h3>Customer details</h3>
          <label className="field">
            Client / School name
            <input value={client.name} onChange={handleClientChange('name')} />
          </label>
          <label className="field">
            Client GSTIN
            <input value={client.gstin} onChange={handleClientChange('gstin')} />
          </label>
          <label className="field">
            Address (one per line)
            <textarea value={client.address} onChange={handleClientChange('address')} />
          </label>
        </div>

        <div className="form-card">
          <h3>Invoice meta</h3>
          <div className="grid-two">
            <label className="field">
              Invoice #
              <input value={invoice.invoiceNumber} onChange={handleInvoiceChange('invoiceNumber')} />
            </label>
            <label className="field">
              Invoice date
              <input value={invoice.invoiceDate} onChange={handleInvoiceChange('invoiceDate')} />
            </label>
          </div>
          <div className="grid-two">
            <label className="field">
              Due date
              <input value={invoice.dueDate} onChange={handleInvoiceChange('dueDate')} />
            </label>
            <label className="field">
              Place of supply
              <input value={invoice.placeOfSupply} onChange={handleInvoiceChange('placeOfSupply')} />
            </label>
          </div>
          <div className="grid-two">
            <label className="field">
              Currency
              <input value={invoice.currency} onChange={handleInvoiceChange('currency')} />
            </label>
            <label className="field">
              Currency symbol
              <input value={invoice.currencySymbol} onChange={handleInvoiceChange('currencySymbol')} />
            </label>
          </div>
        </div>

        <div className="form-card">
          <div className="panel-row">
            <h3>Line items</h3>
            <button className="btn ghost sm" type="button" onClick={addLineItem}>
              Add item
            </button>
          </div>
          {lineItems.map((item, index) => (
            <div className="line-item-form" key={`line-${index}`}>
              <label className="field">
                Item description
                <input
                  value={item.description}
                  onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                />
              </label>
              <label className="field">
                HSN / SAC
                <input value={item.hsn} onChange={(e) => handleLineItemChange(index, 'hsn', e.target.value)} />
              </label>
              <div className="grid-three">
                <label className="field">
                  Qty
                  <input value={item.qty} onChange={(e) => handleLineItemChange(index, 'qty', e.target.value)} />
                </label>
                <label className="field">
                  Rate
                  <input value={item.rate} onChange={(e) => handleLineItemChange(index, 'rate', e.target.value)} />
                </label>
                <label className="field">
                  IGST
                  <input value={item.igst} onChange={(e) => handleLineItemChange(index, 'igst', e.target.value)} />
                </label>
                <label className="field">
                  Cess
                  <input value={item.cess} onChange={(e) => handleLineItemChange(index, 'cess', e.target.value)} />
                </label>
              </div>
              {lineItems.length > 1 && (
                <button
                  type="button"
                  className="btn ghost sm remove"
                  onClick={() => removeLineItem(index)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="form-card">
          <h3>Notes & terms</h3>
          <label className="field">
            Notes
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <label className="field">
            Terms & Conditions
            <textarea value={terms} onChange={(event) => setTerms(event.target.value)} />
          </label>
          <label className="field">
            Payment link / gateway text
            <input
              value={paymentGateway}
              placeholder="+ Add Payment Gateway"
              onChange={(event) => setPaymentGateway(event.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="preview-panel">
        <div className="invoice-shell" ref={previewRef}>
          <div className="classic-invoice">
            <header className="classic-header">
              <div className="header-left">
                <div className="logo-stack">
                  {logo && <img src={logo} alt="Company logo" />}
                </div>
                <div className="classic-company">
                  <h3>{company.name || 'Business Name'}</h3>
                  <p className="proprietor">{company.proprietor}</p>
                  <p className="label">Company's GSTIN</p>
                  <p>{company.gstin || '—'}</p>
                  {companyAddressLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
              <div className="classic-title-block">
                <p className="classic-title">{invoice.type}</p>
                <p className="invoice-number">Invoice# {invoice.invoiceNumber || '—'}</p>
              </div>
            </header>

            <section className="classic-bill">
              <div>
                <h4>Bill To:</h4>
                <p className="bill-name">{client.name || 'Client Name'}</p>
                <p>{client.gstin || 'Client GSTIN'}</p>
                {clientAddressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <div className="bill-dates">
                <div>
                  <span>Invoice Date :</span>
                  <strong>{invoice.invoiceDate || '—'}</strong>
                </div>
                <div>
                  <span>Due Date :</span>
                  <strong>{invoice.dueDate || '—'}</strong>
                </div>
              </div>
            </section>

            <p className="classic-supply">Place of Supply: {invoice.placeOfSupply || '—'}</p>

            <table className="classic-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Item Description</th>
                  <th>HSN/SAC</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>IGST</th>
                  <th>Cess</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {lineItems.map((item, index) => {
                  const qty = parseFloat(item.qty) || 0
                  const rate = parseFloat(item.rate) || 0
                  const igst = parseFloat(item.igst) || 0
                  const cess = parseFloat(item.cess) || 0
                      const lineTotal = qty * rate

                  return (
                    <tr key={`${item.description}-${index}`}>
                      <td>{index + 1}</td>
                      <td>{item.description || 'Item'}</td>
                      <td>{item.hsn || '—'}</td>
                      <td>{qty}</td>
                      <td>{formatter.format(rate || 0)}</td>
                      <td>
                        {igst.toFixed(2)}
                            <div className="tax-subtext">
                              {invoice.taxRate ? `${invoice.taxRate}%` : ''}
                            </div>
                      </td>
                      <td>
                        {cess.toFixed(2)}
                            <div className="tax-subtext">0%</div>
                      </td>
                      <td>{formatter.format(lineTotal)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <div className="classic-summary">
              <div className="summary-lines">
                <div className="summary-line">
                  <span>Sub Total</span>
                  <span>{formatter.format(totals.subtotal)}</span>
                </div>
                <div className="summary-line">
                  <span>{invoice.taxLabel || `IGST (${invoice.taxRate || '0'}%)`}</span>
                  <span>{formatter.format(totals.igstTotal)}</span>
                </div>
                {totals.cessTotal > 0 && (
                  <div className="summary-line">
                    <span>Cess</span>
                    <span>{formatter.format(totals.cessTotal)}</span>
                  </div>
                )}
              </div>
              <div className="grand-total-box">
                <p>Total</p>
                <p>{formatter.format(totals.grandTotal)}</p>
              </div>
            </div>

            <section className="notes-area">
              <div className="notes-block">
                <h4>Notes</h4>
                <p>{notes}</p>
              </div>
              <div className="notes-block">
                <h4>Terms & Conditions</h4>
                <p>{terms}</p>
              </div>
              {paymentGateway && (
                <p className="payment-link">{paymentGateway}</p>
              )}
            </section>

            <footer className="classic-footer">
              <p>Crafted with ease using Zoho Invoice</p>
              <p>Visit zoho.com/invoice to create truly professional invoices</p>
            </footer>
          </div>
        </div>
      </section>
    </div>
  )
}

export default App
