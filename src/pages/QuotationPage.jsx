import { useEffect, useMemo, useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import * as pdfjsLib from 'pdfjs-dist'
import dmLogo from '../assets/dm-logo.svg'
import InvoiceForm from '../components/forms/InvoiceForm.jsx'

// Configure PDF.js worker - use local file from public folder
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
}
import InvoicePreview from '../components/preview/InvoicePreview.jsx'
import {
  initialClient,
  initialCompany,
  initialQuotation,
  initialLineItems,
  initialQuotationNotes,
  initialQuotationTerms,
} from '../data/seed.js'
import { useInvoiceTotals } from '../hooks/useInvoiceTotals.js'
import '../styles/invoice.css'

function QuotationPage() {
  const [company, setCompany] = useState(initialCompany)
  const [client, setClient] = useState(initialClient)
  const [quotation, setQuotation] = useState(initialQuotation)
  const [lineItems, setLineItems] = useState(initialLineItems)
  const [notes, setNotes] = useState(initialQuotationNotes)
  const [terms, setTerms] = useState(initialQuotationTerms)
  const [paymentGateway, setPaymentGateway] = useState('')
  const [logo, setLogo] = useState(dmLogo)
  const [showTableHeadings, setShowTableHeadings] = useState(true)
  const [columnVisibility, setColumnVisibility] = useState({
    serial: true,
    description: true,
    hsn: true,
    qty: true,
    rate: true,
    igst: true,
    cess: true,
    amount: true,
  })

  const previewRef = useRef(null)

  // Convert quotation to invoice format for compatibility
  const invoice = {
    type: quotation.type,
    invoiceNumber: quotation.quotationNumber,
    invoiceDate: quotation.quotationDate,
    dueDate: quotation.validUntil,
    placeOfSupply: quotation.placeOfSupply,
    currency: quotation.currency,
    currencySymbol: quotation.currencySymbol,
    taxLabel: quotation.taxLabel,
    taxRate: quotation.taxRate,
  }

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: (quotation.currency || 'INR').toUpperCase(),
        minimumFractionDigits: 2,
      }),
    [quotation.currency],
  )

  const totals = useInvoiceTotals(lineItems)

  // Load last quotation number from localStorage on mount
  useEffect(() => {
    const lastQuotationNumber = localStorage.getItem('lastQuotationNumber')
    if (lastQuotationNumber) {
      setQuotation((prev) => ({ ...prev, quotationNumber: lastQuotationNumber }))
    }
  }, [])

  // Generate next sequential quotation number
  const generateNextQuotationNumber = () => {
    const currentNumber = quotation.quotationNumber || '001'
    const numericMatch = currentNumber.match(/(\d+)$/)
    if (numericMatch) {
      const numericPart = parseInt(numericMatch[1], 10)
      const nextNumber = numericPart + 1
      const prefix = currentNumber.replace(/\d+$/, '')
      const paddedNumber = String(nextNumber).padStart(3, '0')
      const newQuotationNumber = prefix + paddedNumber
      
      setQuotation((prev) => ({ ...prev, quotationNumber: newQuotationNumber }))
      localStorage.setItem('lastQuotationNumber', newQuotationNumber)
    } else {
      const newQuotationNumber = '001'
      setQuotation((prev) => ({ ...prev, quotationNumber: newQuotationNumber }))
      localStorage.setItem('lastQuotationNumber', newQuotationNumber)
    }
  }

  const handleCompanyChange = (field) => (event) => {
    const value = event.target.value
    setCompany((prev) => ({ ...prev, [field]: value }))
  }

  const handleClientChange = (field) => (event) => {
    const value = event.target.value
    setClient((prev) => ({ ...prev, [field]: value }))
  }

  // Helper function to format date for display
  const formatDateForDisplay = (dateString) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return dateString
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return dateString
    }
  }

  // Helper function to convert display date to YYYY-MM-DD format
  const parseDateForInput = (dateString) => {
    if (!dateString) return ''
    try {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString
      }
      const date = new Date(dateString)
      if (!isNaN(date.getTime())) {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }
      return ''
    } catch {
      return ''
    }
  }

  const handleQuotationChange = (field) => (event) => {
    const value = event.target.value
    setQuotation((prev) => ({ ...prev, [field]: value }))
    if (field === 'quotationNumber') {
      localStorage.setItem('lastQuotationNumber', value)
    }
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
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const maxWidth = 300
        const maxHeight = 300
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        setLogo(canvas.toDataURL('image/png'))
      }
      img.src = e.target?.result?.toString() ?? ''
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

    pdf.save(`quotation-${quotation.quotationNumber || 'quotation'}.pdf`)
  }

  // Export quotation data as JSON
  const exportQuotationData = () => {
    const quotationData = {
      company,
      client,
      quotation,
      lineItems,
      notes,
      terms,
      paymentGateway,
      showTableHeadings,
      columnVisibility,
      logo: logo !== dmLogo ? logo : null,
      type: 'quotation',
    }
    const dataStr = JSON.stringify(quotationData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `quotation-${quotation.quotationNumber || 'data'}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // Import/upload quotation data from JSON or PDF file
  const handleQuotationUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const fileType = file.type
    const fileName = file.name.toLowerCase()

    try {
      if (fileType === 'application/json' || fileName.endsWith('.json')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const quotationData = JSON.parse(e.target?.result?.toString() ?? '{}')
            
            if (quotationData.company) setCompany(quotationData.company)
            if (quotationData.client) setClient(quotationData.client)
            if (quotationData.quotation) setQuotation(quotationData.quotation)
            if (quotationData.lineItems) setLineItems(quotationData.lineItems)
            if (quotationData.notes !== undefined) setNotes(quotationData.notes)
            if (quotationData.terms !== undefined) setTerms(quotationData.terms)
            if (quotationData.paymentGateway !== undefined) setPaymentGateway(quotationData.paymentGateway)
            if (quotationData.showTableHeadings !== undefined) setShowTableHeadings(quotationData.showTableHeadings)
            if (quotationData.columnVisibility) setColumnVisibility(quotationData.columnVisibility)
            if (quotationData.logo) {
              setLogo(quotationData.logo)
            } else {
              setLogo(dmLogo)
            }
            
            if (quotationData.quotation?.quotationNumber) {
              localStorage.setItem('lastQuotationNumber', quotationData.quotation.quotationNumber)
            }
          } catch (error) {
            alert('Error loading quotation file. Please make sure it is a valid JSON file.')
            console.error('Error parsing quotation data:', error)
          }
        }
        reader.readAsText(file)
      } else {
        alert('Please upload a JSON file for quotations. PDF upload is available for invoices.')
      }
    } catch (error) {
      alert(`Error processing file: ${error.message}`)
      console.error('Error processing file:', error)
    }
    
    event.target.value = ''
  }

  return (
    <div className="page-grid">
      <InvoiceForm
        company={company}
        client={client}
        invoice={invoice}
        lineItems={lineItems}
        notes={notes}
        terms={terms}
        paymentGateway={paymentGateway}
        onCompanyChange={handleCompanyChange}
        onClientChange={handleClientChange}
        onInvoiceChange={(field) => (event) => {
          const value = event.target.value
          if (field === 'invoiceNumber') {
            handleQuotationChange('quotationNumber')(event)
          } else if (field === 'invoiceDate') {
            handleQuotationChange('quotationDate')(event)
          } else if (field === 'dueDate') {
            handleQuotationChange('validUntil')(event)
          } else {
            handleQuotationChange(field)(event)
          }
        }}
        onLineItemChange={handleLineItemChange}
        onAddLineItem={addLineItem}
        onRemoveLineItem={removeLineItem}
        onNotesChange={(event) => setNotes(event.target.value)}
        onTermsChange={(event) => setTerms(event.target.value)}
        onPaymentGatewayChange={(event) => setPaymentGateway(event.target.value)}
        onLogoUpload={handleLogoUpload}
        onResetLogo={resetLogo}
        onGeneratePdf={generatePdf}
        showTableHeadings={showTableHeadings}
        onShowTableHeadingsChange={(event) => setShowTableHeadings(event.target.checked)}
        columnVisibility={columnVisibility}
        onColumnVisibilityChange={(column, visible) => {
          setColumnVisibility((prev) => ({ ...prev, [column]: visible }))
        }}
        onGenerateInvoiceNumber={generateNextQuotationNumber}
        formatDateForDisplay={formatDateForDisplay}
        parseDateForInput={parseDateForInput}
        onExportInvoice={exportQuotationData}
        onUploadInvoice={handleQuotationUpload}
        documentType="quotation"
      />

      <InvoicePreview
        company={company}
        client={client}
        invoice={invoice}
        lineItems={lineItems}
        notes={notes}
        terms={terms}
        paymentGateway={paymentGateway}
        logo={logo}
        previewRef={previewRef}
        totals={totals}
        formatter={formatter}
        showTableHeadings={showTableHeadings}
        columnVisibility={columnVisibility}
        formatDateForDisplay={formatDateForDisplay}
        documentType="quotation"
      />
    </div>
  )
}

export default QuotationPage



