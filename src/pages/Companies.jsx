
import { useState } from 'react'
import { Link } from 'react-router-dom'

const subcategories = {
  Manufacturing: [
    'Food & Beverages',
    'Agriculture & Agro Processing',
    'Textiles & Garments',
    'Chemicals & Fertilizers',
    'Construction Materials',
    'Electronics & Electricals',
    'Automotive & Transportation',
    'Energy & Power',
    'Mining & Metals',
    'Plastics & Rubber',
    'Pharmaceuticals & Healthcare Products',
    'Furniture & Wood Products',
    'Oil & Gas Products',
    'Paper & Printing'
  ],
  Trading: [
    'Food & Beverages',
    'Agricultural Products',
    'Textiles & Garments',
    'Chemicals & Fertilizers',
    'Construction Materials',
    'Electronics & Electricals',
    'Automotive & Spare Parts',
    'Energy & Power',
    'Mining & Metals',
    'Plastics & Rubber',
    'Pharmaceuticals & Healthcare Products',
    'Furniture & Wood Products',
    'Oil & Gas Products',
    'Paper & Printing',
    'Import & Export',
    'Wholesale & Distribution',
    'General Trading'
  ]
}

function Companies({
  companies,
  handleUpdateCompany,
  handleDeleteCompany,
  loggedInUser
}) {
  const isAdmin = loggedInUser?.role === 'Admin'

  const [selectedCompany, setSelectedCompany] = useState(null)
  const [deleteCompany, setDeleteCompany] = useState(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')

  const [editCategory, setEditCategory] = useState('')

  const countries = [
    ...new Set(companies.map(company => company.country).filter(Boolean))
  ].sort()

  const filteredCompanies = companies.filter(company => {
    const name = company.name || company.company_name || ''
    const subcategory = company.subcategory || company.sub_category || ''

    const searchText = `
      ${name}
      ${company.country || ''}
      ${company.city || ''}
      ${company.category || ''}
      ${subcategory}
      ${company.email || ''}
      ${company.phone || ''}
      ${company.whatsapp || ''}
    `.toLowerCase()

    return (
      searchText.includes(searchTerm.toLowerCase().trim()) &&
      (!selectedCountry || company.country === selectedCountry) &&
      (!selectedCategory || company.category === selectedCategory) &&
      (!selectedSubcategory || subcategory === selectedSubcategory)
    )
  })

  const handleEditSubmit = async event => {
    event.preventDefault()

    const formData = new FormData(event.target)

    const updatedCompany = {
      ...selectedCompany,
      name: formData.get('name'),
      country: formData.get('country'),
      city: formData.get('city'),
      address: formData.get('address'),
      website: formData.get('website'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      whatsapp: formData.get('whatsapp'),
      category: formData.get('category'),
      subcategory: formData.get('subcategory'),
      description: formData.get('description')
    }

    await handleUpdateCompany(selectedCompany.id, updatedCompany)
    setSelectedCompany(null)
    setEditCategory('')
  }

  const getWebsiteUrl = website => {
    if (!website) return ''
    return website.startsWith('http') ? website : `https://${website}`
  }

  const openEditForm = company => {
    setSelectedCompany(company)
    setEditCategory(company.category || '')
  }

  return (
    <div className="companies-page">

      {/* Search and Filters */}
      <div className="company-filters">

        <input
          type="text"
          placeholder="Search company name, country, city..."
          value={searchTerm}
          onChange={event => setSearchTerm(event.target.value)}
        />

        <select
          value={selectedCountry}
          onChange={event => setSelectedCountry(event.target.value)}
        >
          <option value="">All Countries</option>
          {countries.map(country => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>

        <select
          value={selectedCategory}
          onChange={event => {
            setSelectedCategory(event.target.value)
            setSelectedSubcategory('')
          }}
        >
          <option value="">All Categories</option>
          <option value="Manufacturing">Manufacturing</option>
          <option value="Trading">Trading</option>
        </select>

        <select
          value={selectedSubcategory}
          onChange={event => setSelectedSubcategory(event.target.value)}
          disabled={!selectedCategory}
        >
          <option value="">All Subcategories</option>

          {(subcategories[selectedCategory] || []).map(item => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="reset-filter-btn"
          onClick={() => {
            setSearchTerm('')
            setSelectedCountry('')
            setSelectedCategory('')
            setSelectedSubcategory('')
          }}
        >
          Reset Filters
        </button>

      </div>

      <p className="company-count">
        Showing {filteredCompanies.length} of {companies.length} companies
      </p>

      {/* Companies Table */}
      <div className="companies-table-wrapper">

        <table className="companies-table">

          <thead>
            <tr>
              <th>Company Name</th>
              <th>Country</th>
              <th>Category</th>
              <th>Subcategory</th>
              <th>City</th>
              <th>Full Address</th>
              <th>Website</th>
              <th>Email</th>
              <th>Call</th>
              <th>WhatsApp</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {filteredCompanies.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 11 : 10}>
                  No companies found.
                </td>
              </tr>
            ) : (
              filteredCompanies.map(company => {
                const name = company.name || company.company_name || ''
                const subcategory =
                  company.subcategory || company.sub_category || ''

                return (
                  <>
                    <tr key={company.id}>

                      <td>
                        <Link to={`/company/${company.id}`}>
                          {name}
                        </Link>
                      </td>

                      <td>{company.country || '-'}</td>
                      <td>{company.category || '-'}</td>
                      <td>{subcategory || '-'}</td>
                      <td>{company.city || '-'}</td>
                      <td>{company.address || '-'}</td>

                      <td>
                        {company.website ? (
                          <a
                            href={getWebsiteUrl(company.website)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="table-action-btn website-btn"
                          >
                            Website
                          </a>
                        ) : '-'}
                      </td>

                      <td>
                        {company.email ? (
                          <a
                            href={`mailto:${company.email}`}
                            className="table-action-btn email-btn"
                          >
                            Email
                          </a>
                        ) : '-'}
                      </td>

                      <td>
                        {company.phone ? (
                          <a
                            href={`tel:${company.phone}`}
                            className="table-action-btn call-btn"
                          >
                            Call
                          </a>
                        ) : '-'}
                      </td>

                      <td>
                        {company.whatsapp ? (
                          <a
                            href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="table-action-btn whatsapp-btn"
                          >
                            WhatsApp
                          </a>
                        ) : '-'}
                      </td>

                      {isAdmin && (
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              onClick={() => openEditForm(company)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteCompany(company)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}

                    </tr>

                    {/* Edit Form - Opens Below Selected Company */}
                    {isAdmin && selectedCompany?.id === company.id && (
                      <tr key={`edit-${company.id}`}>
                        <td colSpan={isAdmin ? 11 : 10}>
                          <div className="edit-company-inline">

                            <h2>
                              Edit {selectedCompany.name || selectedCompany.company_name}
                            </h2>

                            <form onSubmit={handleEditSubmit}>

                              <label>Company Name</label>
                              <input
                                name="name"
                                defaultValue={selectedCompany.name || selectedCompany.company_name || ''}
                                required
                              />

                              <label>Country</label>
                              <input
                                name="country"
                                defaultValue={selectedCompany.country || ''}
                                required
                              />

                              <label>City</label>
                              <input
                                name="city"
                                defaultValue={selectedCompany.city || ''}
                              />

                              <label>Full Address</label>
                              <textarea
                                name="address"
                                defaultValue={selectedCompany.address || ''}
                              />

                              <label>Website</label>
                              <input
                                name="website"
                                defaultValue={selectedCompany.website || ''}
                              />

                              <label>Email</label>
                              <input
                                name="email"
                                type="email"
                                defaultValue={selectedCompany.email || ''}
                              />

                              <label>Phone</label>
                              <input
                                name="phone"
                                defaultValue={selectedCompany.phone || ''}
                              />

                              <label>WhatsApp</label>
                              <input
                                name="whatsapp"
                                defaultValue={selectedCompany.whatsapp || ''}
                              />

                              <label>Category</label>
                              <select
                                name="category"
                                value={editCategory}
                                onChange={event => {
                                  setEditCategory(event.target.value)
                                }}
                                required
                              >
                                <option value="">Select Category</option>
                                <option value="Manufacturing">Manufacturing</option>
                                <option value="Trading">Trading</option>
                              </select>

                              <label>Subcategory</label>
                              <select
                                name="subcategory"
                                defaultValue={selectedCompany.subcategory || selectedCompany.sub_category || ''}
                                required
                              >
                                <option value="">Select Subcategory</option>

                                {(subcategories[editCategory] || []).map(item => (
                                  <option key={item} value={item}>
                                    {item}
                                  </option>
                                ))}
                              </select>

                              <label>Description</label>
                              <textarea
                                name="description"
                                defaultValue={selectedCompany.description || ''}
                              />

                              <div className="company-actions">
                                <button type="submit">
                                  Save Changes
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedCompany(null)
                                    setEditCategory('')
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>

                            </form>
                          </div>
                        </td>
                      </tr>
                    )}

                  </>
                )
              })
            )}
          </tbody>

        </table>
      </div>

      {/* Delete Confirmation */}
      {isAdmin && deleteCompany && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-modal">

            <h2>Delete Company?</h2>

            <p>
              Are you sure you want to delete
              <strong> {deleteCompany.name || deleteCompany.company_name}</strong>?
            </p>

            <div className="company-actions">

              <button
                type="button"
                onClick={async () => {
                  await handleDeleteCompany(deleteCompany.id)
                  setDeleteCompany(null)
                }}
              >
                Yes, Delete
              </button>

              <button
                type="button"
                onClick={() => setDeleteCompany(null)}
              >
                Cancel
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Companies
