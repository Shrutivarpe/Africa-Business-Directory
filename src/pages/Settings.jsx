
import { useState } from 'react'
import ExcelJS from 'exceljs'

function Settings({ companies = [] }) {
  const [activeSection, setActiveSection] = useState('Profile')

  const [profile, setProfile] = useState(() => {
    const savedProfile = localStorage.getItem('adminProfile')
    return savedProfile
      ? JSON.parse(savedProfile)
      : {
          name: 'Admin',
          email: 'admin@interagro.com'
        }
  })

  const [appSettings, setAppSettings] = useState(() => {
    const savedSettings = localStorage.getItem('appSettings')
    return savedSettings
      ? JSON.parse(savedSettings)
      : {
          appName: 'Africa Business Directory',
          defaultCountry: 'Senegal',
          defaultCategory: 'Manufacturing'
        }
  })

  const [currentPassword, setCurrentPassword] = useState('Admin@123')
  const [enteredCurrentPassword, setEnteredCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)

  // EXPORT STATES
  const [exportCountry, setExportCountry] = useState('')
  const [exportCategory, setExportCategory] = useState('')
  const [exportSubcategoryCategory, setExportSubcategoryCategory] = useState('')
  const [exportSubcategory, setExportSubcategory] = useState('')
  const [exportSearch, setExportSearch] = useState('')
  const [selectedCompanies, setSelectedCompanies] = useState([])

  const sections = [
    { name: 'Profile', icon: '👤' },
    { name: 'Security', icon: '🔒' },
    { name: 'Application', icon: '⚙️' },
    { name: 'Permissions', icon: '🛡️' },
    { name: 'Data Management', icon: '📁' }
  ]

  // PROFILE SAVE
  const handleSaveProfile = () => {
    if (!profile.name.trim() || !profile.email.trim()) {
      alert('Please fill all fields!')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(profile.email.trim())) {
      alert('Please enter a valid email address!')
      return
    }

    const updatedProfile = {
      name: profile.name.trim(),
      email: profile.email.trim()
    }

    localStorage.setItem('adminProfile', JSON.stringify(updatedProfile))
    setProfile(updatedProfile)

    alert('Profile updated successfully!')
  }

  // APPLICATION SAVE
  const handleSaveApplication = () => {
    if (!appSettings.appName.trim()) {
      alert('Application Name is required!')
      return
    }

    localStorage.setItem('appSettings', JSON.stringify(appSettings))
    alert('Application settings saved successfully!')
  }

  // PERMISSIONS SAVE
  const handleSavePermissions = () => {
    const permissions = {
      Admin: 'Full Access',
      NormalUser: 'View Only'
    }

    localStorage.setItem('userPermissions', JSON.stringify(permissions))
    alert('Permissions saved successfully!')
  }

  // PASSWORD CHANGE
  const handleChangePassword = () => {
    if (!enteredCurrentPassword || !newPassword || !confirmPassword) {
      alert('Please fill all password fields!')
      return
    }

    if (enteredCurrentPassword !== currentPassword) {
      alert('Current password is incorrect!')
      return
    }

    if (newPassword.length < 8) {
      alert('Password must be at least 8 characters!')
      return
    }

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    setCurrentPassword(newPassword)
    setEnteredCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setShowPasswords(false)

    alert('Password changed successfully!')
  }

  // PROFESSIONAL EXCEL EXPORT FUNCTION
  const exportToExcel = async (data, fileName) => {
    if (!data || data.length === 0) {
      alert('No companies available to export!')
      return
    }

    try {
      const workbook = new ExcelJS.Workbook()
      workbook.creator = 'Africa Business Directory'
      workbook.created = new Date()

      const worksheet = workbook.addWorksheet('Companies')

      worksheet.columns = [
        { header: 'Company Name', key: 'name', width: 25 },
        { header: 'Country', key: 'country', width: 18 },
        { header: 'City', key: 'city', width: 18 },
        { header: 'Address', key: 'address', width: 30 },
        { header: 'Website', key: 'website', width: 28 },
        { header: 'Email', key: 'email', width: 28 },
        { header: 'Phone', key: 'phone', width: 18 },
        { header: 'WhatsApp', key: 'whatsapp', width: 18 },
        { header: 'Category', key: 'category', width: 25 },
        { header: 'Subcategory', key: 'subcategory', width: 25 }
      ]

      data.forEach(company => {
        worksheet.addRow({
          name: company.name || company.company_name || '',
          country: company.country || '',
          city: company.city || '',
          address: company.address || '',
          website: company.website || '',
          email: company.email || '',
          phone: company.phone || '',
          whatsapp: company.whatsapp || '',
          category: company.category || company.industry || '',
          subcategory: company.subcategory || company.sub_category || ''
        })
      })

      // HEADER FORMATTING
      const header = worksheet.getRow(1)
      header.height = 30

      header.eachCell(cell => {
        cell.font = {
          bold: true,
          color: { argb: 'FFFFFFFF' },
          size: 12
        }

        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF1E3A8A' }
        }

        cell.alignment = {
          horizontal: 'center',
          vertical: 'middle'
        }

        cell.border = {
          top: { style: 'thin' },
          bottom: { style: 'thin' },
          left: { style: 'thin' },
          right: { style: 'thin' }
        }
      })

      // ROW FORMATTING
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          row.height = 22

          row.eachCell(cell => {
            cell.alignment = {
              vertical: 'middle',
              wrapText: true
            }

            cell.border = {
              top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
              bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
              left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
              right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
            }
          })
        }
      })

      // FILTER AND FREEZE HEADER
      worksheet.autoFilter = {
        from: 'A1',
        to: 'J1'
      }

      worksheet.views = [
        { state: 'frozen', ySplit: 1 }
      ]

      // DOWNLOAD FILE
      const buffer = await workbook.xlsx.writeBuffer()

      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      setTimeout(() => URL.revokeObjectURL(url), 1000)

      alert(
        `Export Successful!\n\nTotal Companies Exported: ${data.length}`
      )
    } catch (error) {
      console.error('Excel Export Error:', error)
      alert('Excel export failed. Please try again!')
    }
  }

  // BACKUP DATA
  const handleBackupData = async () => {
    try {
      const convertImage = async (image) => {
        if (!image) return null

        if (typeof image === 'string') {
          if (image.startsWith('data:')) return image

          try {
            const response = await fetch(image)
            const blob = await response.blob()

            return await new Promise((resolve, reject) => {
              const reader = new FileReader()
              reader.onloadend = () => resolve(reader.result)
              reader.onerror = reject
              reader.readAsDataURL(blob)
            })
          } catch {
            return image
          }
        }

        return await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(image)
        })
      }

      const backupCompanies = await Promise.all(
        companies.map(async (company) => ({
          ...company,
          logo: await convertImage(company.logo),
          photos: await Promise.all(
            (company.photos || []).map(photo => convertImage(photo))
          )
        }))
      )

      const backupData = {
        backupDate: new Date().toISOString(),
        companies: backupCompanies,
        profile,
        appSettings
      }

      const blob = new Blob(
        [JSON.stringify(backupData, null, 2)],
        { type: 'application/json' }
      )

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `Africa_Business_Directory_Backup_${Date.now()}.json`
      link.click()

      URL.revokeObjectURL(url)

      alert('Backup created successfully!')
    } catch (error) {
      console.error('Backup Error:', error)
      alert('Unable to create backup. Please try again.')
    }
  }

  // EXPORT ALL COMPANIES
  const handleExportAll = () => {
    exportToExcel(companies, 'Africa_Business_Directory.xlsx')
  }

  // EXPORT BY COUNTRY
  const handleExportCountry = () => {
    if (!exportCountry) {
      alert('Please select a country!')
      return
    }

    const filtered = companies.filter(
      company => company.country === exportCountry
    )

    exportToExcel(
      filtered,
      `${exportCountry}_Companies.xlsx`
    )
  }

  // EXPORT BY CATEGORY
  const handleExportCategory = () => {
    if (!exportCategory) {
      alert('Please select a category!')
      return
    }

    const filtered = companies.filter(
      company => (company.category || company.industry) === exportCategory
    )

    exportToExcel(
      filtered,
      `${exportCategory.replace(/[^a-z0-9]/gi, '_')}_Companies.xlsx`
    )
  }

  // EXPORT BY CATEGORY AND SUBCATEGORY
  const handleExportSubcategory = () => {
    if (!exportSubcategoryCategory) {
      alert('Please select a category!')
      return
    }

    if (!exportSubcategory) {
      alert('Please select a subcategory!')
      return
    }

    const filtered = companies.filter(company =>
      (company.category || company.industry) === exportSubcategoryCategory &&
      (company.subcategory || company.sub_category) === exportSubcategory
    )

    exportToExcel(
      filtered,
      `${exportSubcategoryCategory}_${exportSubcategory}_Companies.xlsx`
        .replace(/[^a-z0-9_.-]/gi, '_')
    )
  }

  // SELECT / DESELECT COMPANY
  const handleSelectCompany = (id) => {
    setSelectedCompanies(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    )
  }

  // EXPORT SELECTED COMPANIES
  const handleExportSelected = () => {
    const selected = companies.filter(company =>
      selectedCompanies.includes(company.id)
    )

    exportToExcel(selected, 'Selected_Companies.xlsx')
  }

  // SEARCH RESULTS
  const searchResults = companies.filter(company => {
    const search = exportSearch.trim().toLowerCase()

    return (
      (company.name || company.company_name || '').toLowerCase().includes(search) ||
      (company.country || '').toLowerCase().includes(search) ||
      (company.city || '').toLowerCase().includes(search) ||
      (company.category || company.industry || '').toLowerCase().includes(search) ||
      (company.subcategory || company.sub_category || '').toLowerCase().includes(search)
    )
  })

  // EXPORT SEARCH RESULTS
  const handleExportSearch = () => {
    if (!exportSearch.trim()) {
      alert('Please enter something to search!')
      return
    }

    exportToExcel(searchResults, 'Search_Results.xlsx')
  }

  const countries = [
    ...new Set(companies.map(company => company.country).filter(Boolean))
  ]

  const categories = [
    ...new Set(
      companies
        .map(company => company.category || company.industry)
        .filter(Boolean)
    )
  ]

  // SHOW SUBCATEGORIES ONLY FOR SELECTED CATEGORY
  const subcategories = [
    ...new Set(
      companies
        .filter(company =>
          (company.category || company.industry) === exportSubcategoryCategory
        )
        .map(company => company.subcategory || company.sub_category)
        .filter(Boolean)
    )
  ]

  return (
    <div className="settings-page">
      <h1>Settings</h1>
      <p>Manage your application preferences and configurations.</p>

      <div className="settings-layout">

        <div className="settings-sidebar">
          {sections.map(section => (
            <button
              key={section.name}
              className={
                activeSection === section.name
                  ? 'settings-nav active'
                  : 'settings-nav'
              }
              onClick={() => setActiveSection(section.name)}
            >
              <span>{section.icon}</span>
              {section.name}
            </button>
          ))}
        </div>

        <div className="settings-content">

          {/* PROFILE SETTINGS */}
          {activeSection === 'Profile' && (
            <>
              <h2>Profile Settings</h2>
              <p>Manage your administrator profile.</p>

              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={profile.name}
                onChange={e =>
                  setProfile({ ...profile, name: e.target.value })
                }
              />

              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={profile.email}
                onChange={e =>
                  setProfile({ ...profile, email: e.target.value })
                }
              />

              <button
                className="settings-save-btn"
                onClick={handleSaveProfile}
              >
                Save Profile
              </button>
            </>
          )}

          {/* SECURITY SETTINGS */}
          {activeSection === 'Security' && (
            <>
              <h2>Security Settings</h2>
              <p>Manage your account security and password.</p>

              <label>Current Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                placeholder="Enter current password"
                value={enteredCurrentPassword}
                onChange={e => setEnteredCurrentPassword(e.target.value)}
              />

              <label>New Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                placeholder="Enter new password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
              />

              <label>Confirm Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />

              <label className="show-password-label">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={e => setShowPasswords(e.target.checked)}
                />
                Show Password
              </label>

              <button
                className="settings-save-btn"
                onClick={handleChangePassword}
              >
                Update Password
              </button>
            </>
          )}

          {/* APPLICATION SETTINGS */}
          {activeSection === 'Application' && (
            <>
              <h2>Application Settings</h2>
              <p>Customize your directory application.</p>

              <label>Application Name</label>
              <input
                value={appSettings.appName}
                onChange={e =>
                  setAppSettings({ ...appSettings, appName: e.target.value })
                }
              />

              <label>Default Country</label>
              <select
                value={appSettings.defaultCountry}
                onChange={e =>
                  setAppSettings({
                    ...appSettings,
                    defaultCountry: e.target.value
                  })
                }
              >
                <option>Senegal</option>
                <option>Ghana</option>
                <option>Nigeria</option>
                <option>Kenya</option>
                <option>South Africa</option>
                <option>Ivory Coast</option>
              </select>

              <label>Default Category</label>
              <select
                value={appSettings.defaultCategory}
                onChange={e =>
                  setAppSettings({
                    ...appSettings,
                    defaultCategory: e.target.value
                  })
                }
              >
                <option>Manufacturing</option>
                <option>Trading</option>
                <option>Installation & Maintenance</option>
              </select>

              <button
                className="settings-save-btn"
                onClick={handleSaveApplication}
              >
                Save Settings
              </button>
            </>
          )}

          {/* PERMISSIONS SETTINGS */}
          {activeSection === 'Permissions' && (
            <>
              <h2>User & Permission Settings</h2>
              <p>Manage access permissions for application users.</p>

              <div className="permission-card">
                <h3>Admin</h3>
                <p>Full access to all application features.</p>

                <ul>
                  <li>✓ View Companies</li>
                  <li>✓ Add Companies</li>
                  <li>✓ Edit Companies</li>
                  <li>✓ Delete Companies</li>
                  <li>✓ Import & Export Excel</li>
                  <li>✓ Manage Users</li>
                  <li>✓ Manage Settings</li>
                </ul>

                <span className="permission-status">Full Access</span>
              </div>

              <div className="permission-card">
                <h3>Normal User</h3>
                <p>Can view and search company information.</p>

                <ul>
                  <li>✓ View Companies</li>
                  <li>✓ Search Companies</li>
                  <li>✗ Add Companies</li>
                  <li>✗ Edit Companies</li>
                  <li>✗ Delete Companies</li>
                  <li>✗ Import & Export Excel</li>
                  <li>✗ Manage Users</li>
                  <li>✗ Manage Settings</li>
                </ul>

                <span className="permission-status">View Only</span>
              </div>

              <button
                className="settings-save-btn"
                onClick={handleSavePermissions}
              >
                Save Permissions
              </button>
            </>
          )}

          {/* DATA MANAGEMENT */}
          {activeSection === 'Data Management' && (
            <>
              <h2>Data Management</h2>
              <p>Manage your company directory data.</p>

              {/* EXPORT ALL */}
              <div className="data-setting-card">
                <h3>Export All Companies</h3>
                <p>Export all company records to a formatted Excel file.</p>

                <button
                  className="settings-action-btn"
                  onClick={handleExportAll}
                >
                  Export All Excel
                </button>
              </div>

              {/* EXPORT BY COUNTRY */}
              <div className="data-setting-card">
                <h3>Export by Country</h3>
                <p>Select a country to export its companies.</p>

                <select
                  value={exportCountry}
                  onChange={e => setExportCountry(e.target.value)}
                >
                  <option value="">Select Country</option>
                  {countries.map(country => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>

                <button
                  className="settings-action-btn"
                  onClick={handleExportCountry}
                >
                  Export Country Excel
                </button>
              </div>

              {/* EXPORT BY CATEGORY */}
              <div className="data-setting-card">
                <h3>Export by Category</h3>
                <p>Select a category to export its companies.</p>

                <select
                  value={exportCategory}
                  onChange={e => setExportCategory(e.target.value)}
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                <button
                  className="settings-action-btn"
                  onClick={handleExportCategory}
                >
                  Export Category Excel
                </button>
              </div>

              {/* EXPORT BY SUBCATEGORY */}
              <div className="data-setting-card">
                <h3>Export by Subcategory</h3>
                <p>Select a category and subcategory to export its companies.</p>

                <select
                  value={exportSubcategoryCategory}
                  onChange={e => {
                    setExportSubcategoryCategory(e.target.value)
                    setExportSubcategory('')
                  }}
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                <select
                  value={exportSubcategory}
                  onChange={e => setExportSubcategory(e.target.value)}
                  disabled={!exportSubcategoryCategory}
                >
                  <option value="">Select Subcategory</option>
                  {subcategories.map(subcategory => (
                    <option key={subcategory} value={subcategory}>
                      {subcategory}
                    </option>
                  ))}
                </select>

                <button
                  className="settings-action-btn"
                  onClick={handleExportSubcategory}
                  disabled={!exportSubcategoryCategory || !exportSubcategory}
                >
                  Export Subcategory Excel
                </button>
              </div>

              {/* SELECTED COMPANIES */}
              <div className="data-setting-card">
                <h3>Export Selected Companies</h3>
                <p>Select companies from the list below.</p>

                {companies.length === 0 ? (
                  <p>No companies available.</p>
                ) : (
                  <div className="export-company-list">

                    <label className="select-all-label">
                      <input
                        type="checkbox"
                        checked={
                          companies.length > 0 &&
                          companies.every(company =>
                            selectedCompanies.includes(company.id)
                          )
                        }
                        onChange={e => {
                          if (e.target.checked) {
                            setSelectedCompanies(
                              companies.map(company => company.id)
                            )
                          } else {
                            setSelectedCompanies([])
                          }
                        }}
                      />
                      <strong>Select All Companies</strong>
                    </label>

                    {companies.map(company => (
                      <label key={company.id}>
                        <input
                          type="checkbox"
                          checked={selectedCompanies.includes(company.id)}
                          onChange={() => handleSelectCompany(company.id)}
                        />
                        {company.name || company.company_name}
                      </label>
                    ))}
                  </div>
                )}

                <p>
                  Selected Companies: {selectedCompanies.length}
                </p>

                <button
                  className="settings-action-btn"
                  onClick={handleExportSelected}
                >
                  Export Selected Excel
                </button>
              </div>

              {/* EXPORT SEARCH RESULTS */}
              <div className="data-setting-card">
                <h3>Export Search Results</h3>
                <p>Search by company name, country, city, category or subcategory.</p>

                <input
                  type="text"
                  placeholder="Search companies..."
                  value={exportSearch}
                  onChange={e => setExportSearch(e.target.value)}
                />

                <p>
                  Matching Companies: {exportSearch.trim() ? searchResults.length : 0}
                </p>

                <button
                  className="settings-action-btn"
                  onClick={handleExportSearch}
                >
                  Export Search Results
                </button>
              </div>

              {/* BACKUP DATA */}
              <div className="data-setting-card">
                <h3>Backup Data</h3>
                <p>Create a backup of application data.</p>

                <button
                  className="settings-action-btn"
                  onClick={handleBackupData}
                >
                  Backup Data
                </button>
              </div>

              {/* IMPORT DATA */}
              <div className="data-setting-card">
                <h3>Import Data</h3>
                <p>Import company records using Excel.</p>

                <button
                  className="settings-action-btn"
                  onClick={() => window.location.href = '/import-excel'}
                >
                  Import Excel
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  )
}

export default Settings
