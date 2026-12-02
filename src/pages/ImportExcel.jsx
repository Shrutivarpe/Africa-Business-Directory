
import { useState } from 'react'
import apiRequest from '../services/api'
import ExcelJS from 'exceljs'

function ImportExcel() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [result, setResult] = useState(null)

  const handleFileUpload = (event) => {
    const selectedFile = event.target.files[0]

    if (!selectedFile) return

    if (!selectedFile.name.toLowerCase().endsWith('.xlsx')) {
      alert('Please select an Excel .xlsx file.')
      event.target.value = ''
      return
    }

    setFile(selectedFile)
    setResult(null)
  }

  // Download Excel Template
  const handleDownloadTemplate = async () => {
    try {
      setDownloading(true)

      const workbook = new ExcelJS.Workbook()
      const worksheet = workbook.addWorksheet('Companies')

      worksheet.columns = [
        { header: 'Company Name', key: 'name', width: 30 },
        { header: 'Country', key: 'country', width: 20 },
        { header: 'City', key: 'city', width: 20 },
        { header: 'Full Address', key: 'address', width: 35 },
        { header: 'Category / Industry', key: 'industry', width: 25 },
        { header: 'Subcategory', key: 'subcategory', width: 25 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Phone', key: 'phone', width: 20 },
        { header: 'WhatsApp', key: 'whatsapp', width: 20 },
        { header: 'Website', key: 'website', width: 30 },
        { header: 'Description', key: 'description', width: 40 }
      ]

      worksheet.getRow(1).font = {
        bold: true,
        color: { argb: 'FFFFFFFF' }
      }

      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF087F68' }
      }

      worksheet.addRow({
        name: 'Example Company',
        country: 'Senegal',
        city: 'Dakar',
        address: 'Example Address',
        industry: 'Manufacturing',
        subcategory: 'Food Processing',
        email: 'example@email.com',
        phone: '+221770000000',
        whatsapp: '+221770000000',
        website: 'https://example.com',
        description: 'Example company description'
      })

      const buffer = await workbook.xlsx.writeBuffer()

      const blob = new Blob(
        [buffer],
        {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }
      )

      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = 'Africa_Business_Directory_Template.xlsx'
      link.click()

      window.URL.revokeObjectURL(url)

    } catch (error) {
      console.error('Template download error:', error)
      alert('Unable to download Excel template.')
    } finally {
      setDownloading(false)
    }
  }

  // Import Excel
  const handleImport = async () => {
    if (!file) {
      alert('Please select an Excel file first.')
      return
    }

    try {
      setLoading(true)
      setResult(null)

      const formData = new FormData()
      formData.append('file', file)

      const response = await apiRequest('/import/companies', {
        method: 'POST',
        body: formData
      })

      setResult(response)
      setFile(null)

      alert('Excel import completed successfully!')

    } catch (error) {
      console.error('Excel import error:', error)
      alert(error.message || 'Excel import failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1>Import Excel</h1>

      <p>
        Upload Excel file to import companies into the directory.
      </p>

      <div className="company-form">
        <h2>Upload Company Data</h2>

        <button
          className="save-btn"
          type="button"
          onClick={handleDownloadTemplate}
          disabled={downloading}
        >
          {downloading ? 'Preparing Template...' : 'Download Excel Template'}
        </button>

        <br /><br />

        <input
          type="file"
          accept=".xlsx"
          onChange={handleFileUpload}
        />

        {file && (
          <p>Selected File: {file.name}</p>
        )}

        <button
          className="save-btn"
          type="button"
          onClick={handleImport}
          disabled={!file || loading}
        >
          {loading ? 'Importing...' : 'Import Companies'}
        </button>

        {result && (
          <div className="excel-result">
            <h2>Import Summary</h2>

            <p>Imported Companies: {result.imported}</p>
            <p>Duplicate Companies Skipped: {result.duplicates}</p>
            <p>Invalid Rows Skipped: {result.invalid}</p>
          </div>
        )}
      </div>
    </>
  )
}

export default ImportExcel
