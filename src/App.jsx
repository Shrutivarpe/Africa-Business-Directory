
import './App.css'
import { useState, useEffect } from 'react'
import apiRequest from './services/api'
import { Routes, Route, Navigate } from 'react-router-dom'

import Countries from './pages/Countries'
import Layout from './Layout'
import Dashboard from './pages/Dashboard'
import Companies from './pages/Companies'
import CompanyProfile from './pages/CompanyProfile'
import Manufacturing from './pages/Manufacturing'
import Trading from './pages/Trading'
import ImportExcel from './pages/ImportExcel'
import Users from './pages/Users'
import Settings from './pages/Settings'
import Login from './pages/Login'
import InstallationMaintenance from './pages/InstallationMaintenance'

function App() {
  const [showForm, setShowForm] = useState(false)

  const [companies, setCompanies] = useState([])
  const [companiesLoading, setCompaniesLoading] = useState(false)
  const [companiesError, setCompaniesError] = useState('')

  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState('')
  const [usersRetry, setUsersRetry] = useState(0)

  const [loggedInUser, setLoggedInUser] = useState(() => {
    const savedUser =
      localStorage.getItem('rememberedUser') ||
      sessionStorage.getItem('loggedInUser')

    return savedUser ? JSON.parse(savedUser) : null
  })

  // Fetch Companies
  useEffect(() => {
    if (!loggedInUser) return

    let isMounted = true

    const fetchCompanies = async () => {
      setCompaniesLoading(true)
      setCompaniesError('')

      try {
        const data = await apiRequest('/companies')

        const formattedCompanies = data.map(company => ({
          ...company,
          id: company.id,
          name: company.company_name,
          category: company.industry,
          logo: company.logo_url,
          photos: company.photos || []
        }))

        if (isMounted) {
          setCompanies(formattedCompanies)
        }

      } catch (error) {
        console.error('Fetch Companies Error:', error)

        if (isMounted) {
          setCompaniesError(error.message)
        }

      } finally {
        if (isMounted) {
          setCompaniesLoading(false)
        }
      }
    }

    fetchCompanies()

    return () => {
      isMounted = false
    }
  }, [loggedInUser])

 
  // Fetch Users - Admin Only
  useEffect(() => {
    if (!loggedInUser || loggedInUser.role !== 'Admin') {
      return
    }

    let isMounted = true

    const fetchUsers = async () => {
      setUsersLoading(true)
      setUsersError('')

      try {
        const data = await apiRequest('/users')

        if (isMounted) {
          setUsers(data)
        }

      } catch (error) {
        console.error('Fetch Users Error:', error)

        if (isMounted) {
          setUsersError(error.message)
        }

      } finally {
        if (isMounted) {
          setUsersLoading(false)
        }
      }
    }

    fetchUsers()

    return () => {
      isMounted = false
    }
  }, [loggedInUser, usersRetry])

  // Retry Users API
  const handleRetryUsers = () => {
    setUsersRetry(prev => prev + 1)
  }

  // Email Validation
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // Add Company
  const handleAddCompany = async (event) => {
    event.preventDefault()

    const formData = new FormData(event.target)
    const email = formData.get('email')?.trim()

    if (email && !isValidEmail(email)) {
      alert('Please enter a valid email address')
      return
    }

    const uploadData = new FormData()

    uploadData.append('company_name', formData.get('name'))
    uploadData.append('country', formData.get('country'))
    uploadData.append('city', formData.get('city'))
    uploadData.append('address', formData.get('address'))
    uploadData.append('website', formData.get('website'))
    uploadData.append('email', formData.get('email'))
    uploadData.append('phone', formData.get('phone'))
    uploadData.append('whatsapp', formData.get('whatsapp'))
    uploadData.append('industry', formData.get('category'))
    uploadData.append('description', '')

    const logo = formData.get('logo')

    if (logo && logo.size > 0) {
      uploadData.append('logo', logo)
    }

    const photos = formData.getAll('photos')

    photos.forEach(photo => {
      if (photo.size > 0) {
        uploadData.append('photos', photo)
      }
    })

    try {
      const response = await apiRequest('/companies', {
        method: 'POST',
        body: uploadData
      })

      const savedCompany = {
        ...Object.fromEntries(uploadData.entries()),
        id: response.companyId,
        name: formData.get('name'),
        category: formData.get('category'),
        logo: response.logo_url || ''
      }

      setCompanies(prevCompanies => [
        savedCompany,
        ...prevCompanies
      ])

      event.target.reset()
      setShowForm(false)

      alert('Company added successfully!')

    } catch (error) {
      console.error('Add Company Error:', error)
      alert(error.message)
    }
  }

  // Delete Company
  const handleDeleteCompany = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this company?'
    )

    if (!confirmDelete) return

    try {
      await apiRequest(`/companies/${id}`, {
        method: 'DELETE'
      })

      setCompanies(prev =>
        prev.filter(company => company.id !== id)
      )

      alert('Company deleted successfully!')

    } catch (error) {
      console.error('Delete Company Error:', error)
      alert(error.message)
    }
  }

  // Update Company
  const handleUpdateCompany = async (id, updatedCompany) => {
    try {
      await apiRequest(`/companies/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          company_name: updatedCompany.name,
          country: updatedCompany.country,
          city: updatedCompany.city,
          address: updatedCompany.address,
          industry: updatedCompany.category,
          email: updatedCompany.email,
          phone: updatedCompany.phone,
          whatsapp: updatedCompany.whatsapp,
          website: updatedCompany.website,
          description: updatedCompany.description || '',
          logo_url: updatedCompany.logo || ''
        })
      })

      setCompanies(prev =>
        prev.map(company =>
          company.id === id
            ? { ...company, ...updatedCompany }
            : company
        )
      )

      alert('Company updated successfully!')

    } catch (error) {
      console.error('Update Company Error:', error)
      alert(error.message)
    }
  }

  // Import Companies
  const handleImportCompanies = async (excelData) => {
    const validRows = excelData.filter(row =>
      row.name && row.name.trim()
    )

    const newCompanies = []

    try {
      for (const row of validRows) {
        const companyData = {
          company_name: row.name.trim(),
          country: row.country || '',
          city: row.city || '',
          address: row.address || '',
          website: row.website || '',
          email: row.email || '',
          phone: row.phone || '',
          industry: row.category || '',
          description: ''
        }

        const response = await apiRequest('/companies', {
          method: 'POST',
          body: JSON.stringify(companyData)
        })

        newCompanies.push({
          ...companyData,
          id: response.companyId,
          name: companyData.company_name,
          category: companyData.industry
        })
      }

      setCompanies(prevCompanies => [
        ...newCompanies,
        ...prevCompanies
      ])

      alert(`${newCompanies.length} companies imported successfully!`)

    } catch (error) {
      console.error('Excel Import Error:', error)

      alert(
        `${newCompanies.length} companies saved. Import stopped: ${error.message}`
      )
    }
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          loggedInUser ? (
            <Navigate to="/" replace />
          ) : (
            <Login
              setLoggedInUser={setLoggedInUser}
            />
          )
        }
      />

      <Route
        path="/"
        element={
          loggedInUser ? (
            <Layout
              showForm={showForm}
              setShowForm={setShowForm}
              loggedInUser={loggedInUser}
              setLoggedInUser={setLoggedInUser}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route
          index
          element={
            <Dashboard
              companies={companies}
              showForm={showForm}
              setShowForm={setShowForm}
              handleAddCompany={handleAddCompany}
              loggedInUser={loggedInUser}
              handleDeleteCompany={handleDeleteCompany}
              handleUpdateCompany={handleUpdateCompany}
              companiesLoading={companiesLoading}
              companiesError={companiesError}
            />
          }
        />

        <Route
          path="companies"
          element={
            <Companies
              companies={companies}
              handleUpdateCompany={handleUpdateCompany}
              handleDeleteCompany={handleDeleteCompany}
              loggedInUser={loggedInUser}
            />
          }
        />

        <Route
          path="countries"
          element={<Countries companies={companies} />}
        />

        <Route
          path="manufacturing"
          element={
            <Manufacturing
              companies={companies}
              handleUpdateCompany={handleUpdateCompany}
              handleDeleteCompany={handleDeleteCompany}
              loggedInUser={loggedInUser}
            />
          }
        />

        <Route
          path="trading"
          element={
            <Trading
              companies={companies}
              handleUpdateCompany={handleUpdateCompany}
              handleDeleteCompany={handleDeleteCompany}
              loggedInUser={loggedInUser}
            />
          }
        />

        <Route
          path="installation-maintenance"
          element={
            <InstallationMaintenance
              companies={companies}
              handleUpdateCompany={handleUpdateCompany}
              handleDeleteCompany={handleDeleteCompany}
              loggedInUser={loggedInUser}
            />
          }
        />

        <Route
          path="import-excel"
          element={
            loggedInUser?.role === 'Admin' ? (
              <ImportExcel
                handleImportCompanies={handleImportCompanies}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="users"
          element={
            loggedInUser?.role === 'Admin' ? (
              <Users
                users={users}
                setUsers={setUsers}
                loggedInUser={loggedInUser}
                usersLoading={usersLoading}
                usersError={usersError}
                onRetryUsers={handleRetryUsers}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="settings"
          element={<Settings companies={companies} />}
        />

        <Route
          path="company/:id"
          element={<CompanyProfile companies={companies} />}
        />
      </Route>
    </Routes>
  )
}

export default App
