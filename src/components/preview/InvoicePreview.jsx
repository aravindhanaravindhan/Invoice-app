const splitLines = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

function InvoicePreview({
  company,
  client,
  invoice,
  lineItems,
  notes,
  terms,
  paymentGateway,
  logo,
  previewRef,
  totals,
  formatter,
  showTableHeadings,
  columnVisibility,
  formatDateForDisplay,
  documentType = 'invoice',
}) {
  const isQuotation = documentType === 'quotation'
  const docLabel = isQuotation ? 'Quotation' : 'Invoice'
  const companyAddressLines = splitLines(company.address)
  const clientAddressLines = splitLines(client.address)
  const clientAddressInline = clientAddressLines.join(', ')

  return (
    <section className="preview-panel">
      <div className="invoice-shell" ref={previewRef}>
        <div className="classic-invoice">
          <header className="classic-header">
            <div className="header-left">
              <div className="logo-stack">{logo && <img src={logo} alt="Company logo" />}</div>
              <div className="classic-company">
                <h3>{company.name || 'Business Name'}</h3>
                <p className="proprietor">{company.proprietor}</p>
                <p className="label">Company's GSTIN</p>
                <p>{company.gstin || '—'}</p>
                {companyAddressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {company.phone && <p>Phone: {company.phone}</p>}
                {company.email && <p>Email: {company.email}</p>}
              </div>
            </div>
            <div className="classic-title-block">
              <p className="classic-title">{invoice.type}</p>
              <p className="invoice-number">{docLabel}# {invoice.invoiceNumber || '—'}</p>
            </div>
          </header>

          <section className="classic-bill">
            <div>
              <h4>Bill To:</h4>
              <p className="bill-name">{client.name || 'Client Name'}</p>
              <p>{client.gstin || 'Client GSTIN'}</p>
              <p>{clientAddressInline || '—'}</p>
            </div>
            <div className="bill-dates">
              <div>
                <span>{docLabel} Date :</span>
                <strong>{formatDateForDisplay ? formatDateForDisplay(invoice.invoiceDate) : invoice.invoiceDate || '—'}</strong>
              </div>
              <div>
                <span>{isQuotation ? 'Valid Until' : 'Due Date'} :</span>
                <strong>{formatDateForDisplay ? formatDateForDisplay(invoice.dueDate) : invoice.dueDate || '—'}</strong>
              </div>
            </div>
          </section>

          <p className="classic-supply">Place of Supply: {invoice.placeOfSupply || '—'}</p>

          <table className="classic-table">
            {showTableHeadings && (
              <thead>
                <tr>
                  {columnVisibility.serial && <th>#</th>}
                  {columnVisibility.description && <th>Item Description</th>}
                  {columnVisibility.hsn && <th>HSN/SAC</th>}
                  {columnVisibility.qty && <th>Qty</th>}
                  {columnVisibility.rate && <th>Rate</th>}
                  {columnVisibility.igst && <th>IGST</th>}
                  {columnVisibility.cess && <th>Cess</th>}
                  {columnVisibility.amount && <th>Amount</th>}
                </tr>
              </thead>
            )}
            <tbody>
              {lineItems.map((item, index) => {
                const qty = parseFloat(item.qty) || 0
                const rate = parseFloat(item.rate) || 0
                const igst = parseFloat(item.igst) || 0
                const cess = parseFloat(item.cess) || 0
                const lineTotal = qty * rate

                return (
                  <tr key={`${item.description}-${index}`}>
                    {columnVisibility.serial && <td data-label="#">{index + 1}</td>}
                    {columnVisibility.description && <td data-label="Item Description">{item.description || 'Item'}</td>}
                    {columnVisibility.hsn && <td data-label="HSN/SAC">{item.hsn || '—'}</td>}
                    {columnVisibility.qty && <td data-label="Qty">{qty}</td>}
                    {columnVisibility.rate && <td data-label="Rate">{formatter.format(rate || 0)}</td>}
                    {columnVisibility.igst && (
                      <td data-label="IGST">
                        {igst.toFixed(2)}
                        <div className="tax-subtext">{invoice.taxRate ? `${invoice.taxRate}%` : ''}</div>
                      </td>
                    )}
                    {columnVisibility.cess && (
                      <td data-label="Cess">
                        {cess.toFixed(2)}
                        <div className="tax-subtext">0%</div>
                      </td>
                    )}
                    {columnVisibility.amount && <td data-label="Amount">{formatter.format(lineTotal)}</td>}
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
            {paymentGateway && <p className="payment-link">{paymentGateway}</p>}
          </section>

          <footer className="classic-footer">
            {/* <p>Crafted with ease using Zoho Invoice</p>
            <p>Visit zoho.com/invoice to create truly professional invoices</p> */}
          </footer>
        </div>
      </div>
    </section>
  )
}

export default InvoicePreview


