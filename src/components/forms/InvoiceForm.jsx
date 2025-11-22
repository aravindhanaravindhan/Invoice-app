function InvoiceForm({
  company,
  client,
  invoice,
  lineItems,
  notes,
  terms,
  paymentGateway,
  onCompanyChange,
  onClientChange,
  onInvoiceChange,
  onLineItemChange,
  onAddLineItem,
  onRemoveLineItem,
  onNotesChange,
  onTermsChange,
  onPaymentGatewayChange,
  onLogoUpload,
  onResetLogo,
  onGeneratePdf,
  showTableHeadings,
  onShowTableHeadingsChange,
  columnVisibility,
  onColumnVisibilityChange,
  onGenerateInvoiceNumber,
  formatDateForDisplay,
  parseDateForInput,
  onExportInvoice,
  onUploadInvoice,
  documentType = 'invoice',
}) {
  const isQuotation = documentType === 'quotation'
  const docLabel = isQuotation ? 'Quotation' : 'Invoice'
  const docLabelLower = isQuotation ? 'quotation' : 'invoice'
  return (
    <section className="controls-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Configure {docLabelLower}</p>
          <h2>Input data</h2>
        </div>
        <div className="header-actions">
          <label className="btn ghost file-upload-label">
            <input
              type="file"
              accept=".json,.pdf,application/json,application/pdf"
              onChange={onUploadInvoice}
              className="file-input-hidden"
            />
            Upload {docLabel}
          </label>
          <button className="btn ghost" type="button" onClick={onExportInvoice}>
            Export Data
          </button>
          <button className="btn primary" type="button" onClick={onGeneratePdf}>
            Generate PDF
          </button>
        </div>
      </div>

      <div className="form-card">
        <h3>Branding & company</h3>
        <label className="field">
          Company name
          <input value={company.name} onChange={onCompanyChange('name')} />
        </label>
        <label className="field">
          Proprietor / Contact
          <input value={company.proprietor} onChange={onCompanyChange('proprietor')} />
        </label>
        <label className="field">
          Company GSTIN
          <input value={company.gstin} onChange={onCompanyChange('gstin')} />
        </label>
        <label className="field">
          Address (one per line)
          <textarea value={company.address} onChange={onCompanyChange('address')} />
        </label>
        <div className="grid-two">
          <label className="field">
            Phone
            <input value={company.phone} onChange={onCompanyChange('phone')} />
          </label>
          <label className="field">
            Email
            <input value={company.email} onChange={onCompanyChange('email')} />
          </label>
        </div>
        <label className="field">
          Logo upload
          <input type="file" accept="image/*" onChange={onLogoUpload} />
        </label>
        <button type="button" className="text-link" onClick={onResetLogo}>
          Use brand logo
        </button>
      </div>

      <div className="form-card">
        <h3>Customer details</h3>
        <label className="field">
          Client / School name
          <input value={client.name} onChange={onClientChange('name')} />
        </label>
        <label className="field">
          Client GSTIN
          <input value={client.gstin} onChange={onClientChange('gstin')} />
        </label>
        <label className="field">
          Address (one per line)
          <textarea value={client.address} onChange={onClientChange('address')} />
        </label>
      </div>

      <div className="form-card">
        <h3>{docLabel} meta</h3>
        <div className="grid-two">
          <label className="field">
            {docLabel} #
            <div className="input-with-button">
              <input value={invoice.invoiceNumber} onChange={onInvoiceChange('invoiceNumber')} />
              <button
                type="button"
                className="btn ghost sm"
                onClick={onGenerateInvoiceNumber}
                title={`Generate next ${docLabelLower} number`}
              >
                Auto
              </button>
            </div>
          </label>
          <label className="field">
            {docLabel} date
            <input
              type="date"
              value={parseDateForInput(invoice.invoiceDate) || ''}
              onChange={onInvoiceChange('invoiceDate')}
            />
          </label>
        </div>
        <div className="grid-two">
          <label className="field">
            {isQuotation ? 'Valid until' : 'Due date'}
            <input
              type="date"
              value={parseDateForInput(invoice.dueDate) || ''}
              onChange={onInvoiceChange('dueDate')}
            />
          </label>
          <label className="field">
            Place of supply
            <input value={invoice.placeOfSupply} onChange={onInvoiceChange('placeOfSupply')} />
          </label>
        </div>
        <div className="grid-two">
          <label className="field">
            Currency
            <input value={invoice.currency} onChange={onInvoiceChange('currency')} />
          </label>
          <label className="field">
            Currency symbol
            <input value={invoice.currencySymbol} onChange={onInvoiceChange('currencySymbol')} />
          </label>
        </div>
        <div className="grid-two">
          <label className="field">
            Tax label
            <input value={invoice.taxLabel} onChange={onInvoiceChange('taxLabel')} />
          </label>
          <label className="field">
            Tax %
            <input value={invoice.taxRate} onChange={onInvoiceChange('taxRate')} />
          </label>
        </div>
        <label className="field checkbox-field">
          <input
            type="checkbox"
            checked={showTableHeadings}
            onChange={onShowTableHeadingsChange}
          />
          <span>Show table headings</span>
        </label>
      </div>

      <div className="form-card">
        <h3>Column Visibility</h3>
        <div className="column-visibility-grid">
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.serial}
              onChange={(e) => onColumnVisibilityChange('serial', e.target.checked)}
            />
            <span># (Serial)</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.description}
              onChange={(e) => onColumnVisibilityChange('description', e.target.checked)}
            />
            <span>Item Description</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.hsn}
              onChange={(e) => onColumnVisibilityChange('hsn', e.target.checked)}
            />
            <span>HSN/SAC</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.qty}
              onChange={(e) => onColumnVisibilityChange('qty', e.target.checked)}
            />
            <span>Qty</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.rate}
              onChange={(e) => onColumnVisibilityChange('rate', e.target.checked)}
            />
            <span>Rate</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.igst}
              onChange={(e) => onColumnVisibilityChange('igst', e.target.checked)}
            />
            <span>IGST</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.cess}
              onChange={(e) => onColumnVisibilityChange('cess', e.target.checked)}
            />
            <span>Cess</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={columnVisibility.amount}
              onChange={(e) => onColumnVisibilityChange('amount', e.target.checked)}
            />
            <span>Amount</span>
          </label>
        </div>
      </div>

      <div className="form-card">
        <div className="panel-row">
          <h3>Line items</h3>
          <button className="btn ghost sm" type="button" onClick={onAddLineItem}>
            Add item
          </button>
        </div>
        {lineItems.map((item, index) => (
          <div className="line-item-form" key={`line-${index}`}>
            <label className="field">
              Item description
              <input
                value={item.description}
                onChange={(e) => onLineItemChange(index, 'description', e.target.value)}
              />
            </label>
            <label className="field">
              HSN / SAC
              <input value={item.hsn} onChange={(e) => onLineItemChange(index, 'hsn', e.target.value)} />
            </label>
            <div className="grid-three">
              <label className="field">
                Qty
                <input value={item.qty} onChange={(e) => onLineItemChange(index, 'qty', e.target.value)} />
              </label>
              <label className="field">
                Rate
                <input value={item.rate} onChange={(e) => onLineItemChange(index, 'rate', e.target.value)} />
              </label>
              <label className="field">
                IGST
                <input value={item.igst} onChange={(e) => onLineItemChange(index, 'igst', e.target.value)} />
              </label>
              <label className="field">
                Cess
                <input value={item.cess} onChange={(e) => onLineItemChange(index, 'cess', e.target.value)} />
              </label>
            </div>
            {lineItems.length > 1 && (
              <button type="button" className="btn ghost sm remove" onClick={() => onRemoveLineItem(index)}>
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
          <textarea value={notes} onChange={onNotesChange} />
        </label>
        <label className="field">
          Terms & Conditions
          <textarea value={terms} onChange={onTermsChange} />
        </label>
        <label className="field">
          Payment link / gateway text
          <input
            value={paymentGateway}
            placeholder="+ Add Payment Gateway"
            onChange={onPaymentGatewayChange}
          />
        </label>
      </div>
    </section>
  )
}

export default InvoiceForm


