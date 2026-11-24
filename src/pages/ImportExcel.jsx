
import { useState } from 'react'
import apiRequest from '../services/api'

function ImportExcel() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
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
