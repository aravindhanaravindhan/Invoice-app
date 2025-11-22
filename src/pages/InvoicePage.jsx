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
  initialInvoice,
  initialLineItems,
  initialNotes,
  initialTerms,
} from '../data/seed.js'
import { useInvoiceTotals } from '../hooks/useInvoiceTotals.js'
import '../styles/invoice.css'

function InvoicePage() {
  const [company, setCompany] = useState(initialCompany)
  const [client, setClient] = useState(initialClient)
  const [invoice, setInvoice] = useState(initialInvoice)
  const [lineItems, setLineItems] = useState(initialLineItems)
  const [notes, setNotes] = useState(initialNotes)
  const [terms, setTerms] = useState(initialTerms)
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

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: (invoice.currency || 'INR').toUpperCase(),
        minimumFractionDigits: 2,
      }),
    [invoice.currency],
  )

  const totals = useInvoiceTotals(lineItems)

  // Load last invoice number from localStorage on mount
  useEffect(() => {
    const lastInvoiceNumber = localStorage.getItem('lastInvoiceNumber')
    if (lastInvoiceNumber) {
      setInvoice((prev) => ({ ...prev, invoiceNumber: lastInvoiceNumber }))
    }
  }, [])

  // Generate next sequential invoice number
  const generateNextInvoiceNumber = () => {
    const currentNumber = invoice.invoiceNumber || '001'
    // Extract numeric part and increment
    const numericMatch = currentNumber.match(/(\d+)$/)
    if (numericMatch) {
      const numericPart = parseInt(numericMatch[1], 10)
      const nextNumber = numericPart + 1
      // Preserve prefix if exists (e.g., "INV-001" -> "INV-002")
      const prefix = currentNumber.replace(/\d+$/, '')
      const paddedNumber = String(nextNumber).padStart(3, '0')
      const newInvoiceNumber = prefix + paddedNumber
      
      setInvoice((prev) => ({ ...prev, invoiceNumber: newInvoiceNumber }))
      localStorage.setItem('lastInvoiceNumber', newInvoiceNumber)
    } else {
      // If no number found, start from 001
      const newInvoiceNumber = '001'
      setInvoice((prev) => ({ ...prev, invoiceNumber: newInvoiceNumber }))
      localStorage.setItem('lastInvoiceNumber', newInvoiceNumber)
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
      if (isNaN(date.getTime())) return dateString // Return original if invalid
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
      // If already in YYYY-MM-DD format, return as is
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString
      }
      // Try parsing the date string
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

  const handleInvoiceChange = (field) => (event) => {
    const value = event.target.value
    setInvoice((prev) => ({ ...prev, [field]: value }))
    // Save invoice number to localStorage when manually changed
    if (field === 'invoiceNumber') {
      localStorage.setItem('lastInvoiceNumber', value)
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

        // Calculate new dimensions while maintaining aspect ratio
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

    pdf.save(`${invoice.invoiceNumber || 'invoice'}.pdf`)
  }

  // Export invoice data as JSON
  const exportInvoiceData = () => {
    const invoiceData = {
      company,
      client,
      invoice,
      lineItems,
      notes,
      terms,
      paymentGateway,
      showTableHeadings,
      columnVisibility,
      logo: logo !== dmLogo ? logo : null, // Only save if custom logo
    }
    const dataStr = JSON.stringify(invoiceData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `invoice-${invoice.invoiceNumber || 'data'}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // Extract text from PDF
  const extractTextFromPDF = async (file) => {
    try {
      // Ensure worker is configured
      if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
      }
      
      // Validate file
      if (!file) {
        throw new Error('No file provided.')
      }
      
      // Check file type - be more lenient with file type checking
      const fileName = file.name.toLowerCase()
      const isValidPDF = file.type === 'application/pdf' || fileName.endsWith('.pdf')
      
      if (!isValidPDF) {
        throw new Error('Invalid file type. Please upload a PDF file.')
      }

      // Read file as array buffer
      const arrayBuffer = await file.arrayBuffer()
      
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error('The PDF file appears to be empty or corrupted.')
      }

      // Load PDF document
      const loadingTask = pdfjsLib.getDocument({ 
        data: arrayBuffer,
        verbosity: 0, // Suppress warnings
      })
      
      const pdf = await loadingTask.promise
      
      if (!pdf || pdf.numPages === 0) {
        throw new Error('The PDF file has no pages.')
      }

      let fullText = ''

      // Extract text from each page
      for (let i = 1; i <= pdf.numPages; i++) {
        try {
          const page = await pdf.getPage(i)
          const textContent = await page.getTextContent()
          
          if (textContent && textContent.items && textContent.items.length > 0) {
            const pageText = textContent.items
              .map((item) => item.str || '')
              .join(' ')
            fullText += pageText + '\n'
          } else {
            // Page might be an image/scanned PDF
            console.warn(`Page ${i} appears to be an image or has no extractable text.`)
          }
        } catch (pageError) {
          console.warn(`Error extracting text from page ${i}:`, pageError)
          // Continue with other pages
        }
      }

      if (!fullText.trim()) {
        throw new Error('No text could be extracted from the PDF. It may be a scanned image. Please use a text-based PDF or manually enter the invoice data.')
      }

      return fullText
    } catch (error) {
      console.error('Error extracting text from PDF:', error)
      
      // Provide more specific error messages
      if (error.message.includes('Invalid PDF')) {
        throw new Error('The file is not a valid PDF. Please check the file and try again.')
      } else if (error.message.includes('password')) {
        throw new Error('The PDF is password protected. Please remove the password and try again.')
      } else if (error.message) {
        throw error
      } else {
        throw new Error('Failed to extract text from PDF. Please make sure it is a valid, text-based PDF file.')
      }
    }
  }

  // Parse extracted text and populate form fields
  const parsePDFText = (text) => {
    const data = {}
    
    // Extract invoice number (multiple patterns)
    const invoiceNumberMatch = 
      text.match(/Invoice[#\s]*:?\s*(\d+)/i) || 
      text.match(/Invoice\s*#\s*(\d+)/i) ||
      text.match(/Invoice\s+Number[:\s]*(\d+)/i)
    if (invoiceNumberMatch) {
      data.invoice = { ...invoice, invoiceNumber: invoiceNumberMatch[1].padStart(3, '0') }
    }

    // Extract dates (multiple formats)
    const datePatterns = [
      /(\w+\s+\d{1,2},?\s+\d{4})/g, // "Nov 17, 2025"
      /(\d{1,2}[-\/]\d{1,2}[-\/]\d{4})/g, // "17-11-2025" or "17/11/2025"
      /(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})/g, // "2025-11-17"
    ]
    
    let dates = []
    for (const pattern of datePatterns) {
      const matches = text.match(pattern)
      if (matches) {
        dates = matches
        break
      }
    }
    
    if (dates && dates.length >= 1) {
      if (!data.invoice) data.invoice = { ...invoice }
      data.invoice.invoiceDate = dates[0]
      if (dates.length >= 2) {
        data.invoice.dueDate = dates[1]
      }
    }

    // Extract company name (look for common patterns)
    const companyNameMatch = 
      text.match(/(?:Company|Business)[\s\w]*:?\s*([A-Z][\w\s&,;.]+)/i) ||
      text.match(/([A-Z][a-z]+\s+(?:Electrical|Plumbing|Services|Company|LLC|Inc)[\w\s&,;.]*)/i)
    if (companyNameMatch) {
      data.company = { ...company, name: companyNameMatch[1].trim() }
    }

    // Extract client name (Bill To section)
    const billToMatch = text.match(/Bill\s+To[:\s]+([A-Z][\w\s]+)/i) ||
                       text.match(/Bill\s+To[:\s]*\n\s*([A-Z][\w\s]+)/i)
    if (billToMatch) {
      data.client = { ...client, name: billToMatch[1].trim() }
    }

    // Extract GSTIN (15 alphanumeric characters)
    const gstinMatches = text.match(/GSTIN[:\s]+([A-Z0-9]{15})/gi)
    if (gstinMatches) {
      if (!data.company) data.company = { ...company }
      const gstin = gstinMatches[0].match(/([A-Z0-9]{15})/i)?.[1]
      if (gstin) {
        data.company.gstin = gstin
      }
      // Also check for client GSTIN
      if (gstinMatches.length > 1 && !data.client) data.client = { ...client }
      if (gstinMatches.length > 1) {
        const clientGstin = gstinMatches[1].match(/([A-Z0-9]{15})/i)?.[1]
        if (clientGstin && data.client) {
          data.client.gstin = clientGstin
        }
      }
    }

    // Extract phone
    const phoneMatch = text.match(/Phone[:\s]+([+\d\s-()]+)/i)
    if (phoneMatch) {
      if (!data.company) data.company = { ...company }
      data.company.phone = phoneMatch[1].trim()
    }

    // Extract email
    const emailMatch = text.match(/Email[:\s]+([\w@.]+)/i)
    if (emailMatch) {
      if (!data.company) data.company = { ...company }
      data.company.email = emailMatch[1].trim()
    }

    // Extract address (look for multi-line addresses)
    const addressMatch = text.match(/(?:Address|Location)[:\s]+([A-Z0-9\s,\n]+(?:India|State|Country)?)/i)
    if (addressMatch) {
      if (!data.company) data.company = { ...company }
      data.company.address = addressMatch[1].trim().replace(/\s+/g, ' ')
    }

    // Extract line items (improved pattern matching)
    const lineItems = []
    // Pattern: description, qty, rate, amount
    const itemPatterns = [
      /([A-Za-z0-9\s.]+)\s+(\d+)\s+([₹$]?\s*\d+[.,]?\d*)\s+([₹$]?\s*\d+[.,]?\d*)/gi,
      /(\d+\.?\s*[A-Za-z0-9\s.]+)\s+(\d+)\s+([₹$]?\s*\d+[.,]?\d*)/gi,
    ]
    
    for (const pattern of itemPatterns) {
      let match
      while ((match = pattern.exec(text)) !== null && lineItems.length < 20) {
        const description = match[1]?.trim()
        const qty = match[2] || '1'
        const rate = match[3]?.replace(/[₹$,]/g, '').trim() || '0'
        
        // Skip if it looks like a header or summary row
        if (description && 
            !description.match(/^(Item|Description|Qty|Rate|Amount|Total|Sub|Tax|#)$/i) &&
            description.length > 2) {
          lineItems.push({
            description: description,
            hsn: '',
            qty: qty,
            rate: rate,
            igst: '0',
            cess: '0',
          })
        }
      }
      if (lineItems.length > 0) break
    }

    if (lineItems.length > 0) {
      data.lineItems = lineItems
    }

    return data
  }

  // Import/upload invoice data from JSON or PDF file
  const handleInvoiceUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const fileType = file.type
    const fileName = file.name.toLowerCase()

    try {
      if (fileType === 'application/json' || fileName.endsWith('.json')) {
        // Handle JSON file
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const invoiceData = JSON.parse(e.target?.result?.toString() ?? '{}')
            
            if (invoiceData.company) setCompany(invoiceData.company)
            if (invoiceData.client) setClient(invoiceData.client)
            if (invoiceData.invoice) setInvoice(invoiceData.invoice)
            if (invoiceData.lineItems) setLineItems(invoiceData.lineItems)
            if (invoiceData.notes !== undefined) setNotes(invoiceData.notes)
            if (invoiceData.terms !== undefined) setTerms(invoiceData.terms)
            if (invoiceData.paymentGateway !== undefined) setPaymentGateway(invoiceData.paymentGateway)
            if (invoiceData.showTableHeadings !== undefined) setShowTableHeadings(invoiceData.showTableHeadings)
            if (invoiceData.columnVisibility) setColumnVisibility(invoiceData.columnVisibility)
            if (invoiceData.logo) {
              setLogo(invoiceData.logo)
            } else {
              setLogo(dmLogo)
            }
            
            if (invoiceData.invoice?.invoiceNumber) {
              localStorage.setItem('lastInvoiceNumber', invoiceData.invoice.invoiceNumber)
            }
          } catch (error) {
            alert('Error loading invoice file. Please make sure it is a valid JSON file.')
            console.error('Error parsing invoice data:', error)
          }
        }
        reader.readAsText(file)
      } else if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
        // Handle PDF file
        const extractedText = await extractTextFromPDF(file)
        const parsedData = parsePDFText(extractedText)
        
        // Update form with extracted data
        if (parsedData.company) {
          setCompany((prev) => ({ ...prev, ...parsedData.company }))
        }
        if (parsedData.client) {
          setClient((prev) => ({ ...prev, ...parsedData.client }))
        }
        if (parsedData.invoice) {
          setInvoice((prev) => ({ ...prev, ...parsedData.invoice }))
          if (parsedData.invoice.invoiceNumber) {
            localStorage.setItem('lastInvoiceNumber', parsedData.invoice.invoiceNumber)
          }
        }
        if (parsedData.lineItems) {
          setLineItems(parsedData.lineItems)
        }
        
        alert('PDF uploaded successfully! Please review and edit the extracted data as needed.')
      } else {
        alert('Unsupported file type. Please upload a JSON or PDF file.')
      }
    } catch (error) {
      alert(`Error processing file: ${error.message}`)
      console.error('Error processing file:', error)
    }
    
    // Reset file input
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
        onInvoiceChange={handleInvoiceChange}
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
        onGenerateInvoiceNumber={generateNextInvoiceNumber}
        formatDateForDisplay={formatDateForDisplay}
        parseDateForInput={parseDateForInput}
        onExportInvoice={exportInvoiceData}
        onUploadInvoice={handleInvoiceUpload}
        documentType="invoice"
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
        documentType="invoice"
      />
    </div>
  )
}

export default InvoicePage


