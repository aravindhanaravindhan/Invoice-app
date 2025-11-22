import { useState } from 'react'
import InvoicePage from './pages/InvoicePage.jsx'
import QuotationPage from './pages/QuotationPage.jsx'
import Navigation from './components/Navigation.jsx'
import './styles/global.css'

function App() {
  const [activeTab, setActiveTab] = useState('invoice')

  return (
    <div className="app-container">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="app-content">
        {activeTab === 'invoice' ? <InvoicePage /> : <QuotationPage />}
      </div>
    </div>
  )
}

export default App
