
import { useState } from 'react'
import { Link } from 'react-router-dom'

function Manufacturing({
  companies,
  handleUpdateCompany,
  handleDeleteCompany,
  loggedInUser
}) {
  const isAdmin = loggedInUser?.role === 'Admin'

  const [selectedCompany, setSelectedCompany] = useState(null)
  const [deleteCompany, setDeleteCompany] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const manufacturingCompanies = companies.filter((company) => {
    const isManufacturing = company.category === 'Manufacturing'

    const searchValue = searchTerm.toLowerCase().trim()

    const matchesSearch =
      (company.name || '').toLowerCase().includes(searchValue) ||
      (company.country || '').toLowerCase().includes(searchValue) ||
      (company.city || '').toLowerCase().includes(searchValue)

    return isManufacturing && matchesSearch
  })

  const handleEditSubmit = async (event) => {
    event.preventDefault()

    if (!isAdmin) return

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
      description: formData.get('description')
    }

    await handleUpdateCompany(selectedCompany.id, updatedCompany)
    setSelectedCompany(null)
  }

  return (
    <>
      <h1>Manufacturing Companies</h1>
      <p>Explore manufacturing companies across Africa.</p>

      <div className="company-list">
        <h2>
          Total Manufacturing Companies: {manufacturingCompanies.length}
        </h2>

        <input
          type="text"
          placeholder="Search by company name, country or city..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {manufacturingCompanies.length === 0 ? (
          <p>No manufacturing companies found.</p>
        ) : (
          manufacturingCompanies.map((company) => (
            <div className="card" key={company.id}>
              {company.logo && (
                <img
                  src={`http://localhost:5001${company.logo}`}
                  alt={`${company.name} Logo`}
                  className="company-logo"
                />
              )}

              <h3>{company.name}</h3>

              <p>Country: {company.country}</p>
              <p>City: {company.city}</p>
              <p>Address: {company.address}</p>
              <p>Category: {company.category}</p>

              <div className="company-contact-buttons">
                {company.phone && (
                  <a href={`tel:${company.phone}`} className="contact-btn call-btn">
                    📞 Call
                  </a>
                )}

                {company.whatsapp && (
                  <a
                    href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-btn whatsapp-btn"
                  >
                    💬 WhatsApp
                  </a>
                )}

                {company.email && (
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(company.email.trim())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-btn email-btn"
                  >
                    ✉️ Email
                  </a>
                )}
              </div>

              <Link
                to={`/company/${company.id}`}
                state={{ from: '/manufacturing' }}
              >
                View Company Profile →
              </Link>

              {isAdmin && (
                <div className="company-actions">
                  <button
                    type="button"
                    onClick={() => setSelectedCompany(company)}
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
              )}

              {isAdmin && selectedCompany?.id === company.id && (
                <div className="edit-company-inline">
                  <h3>Edit {company.name}</h3>

                  <form onSubmit={handleEditSubmit}>
                    <label>Company Name</label>
                    <input name="name" defaultValue={company.name || ''} required />

                    <label>Country</label>
                    <input name="country" defaultValue={company.country || ''} />

                    <label>City</label>
                    <input name="city" defaultValue={company.city || ''} />

                    <label>Address</label>
                    <textarea name="address" defaultValue={company.address || ''} />

                    <label>Website</label>
                    <input name="website" defaultValue={company.website || ''} />

                    <label>Email</label>
                    <input name="email" type="email" defaultValue={company.email || ''} />

                    <label>Phone</label>
                    <input name="phone" defaultValue={company.phone || ''} />

                    <label>WhatsApp Number</label>
                    <input
                      name="whatsapp"
                      type="tel"
                      defaultValue={company.whatsapp || ''}
                    />

                    <label>Category / Industry</label>
                    <input name="category" defaultValue={company.category || ''} />

                    <label>Description</label>
                    <textarea name="description" defaultValue={company.description || ''} />

                    <div className="company-actions">
                      <button type="submit">Save Changes</button>
                      <button
                        type="button"
                        onClick={() => setSelectedCompany(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {isAdmin && deleteCompany && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-modal">
            <h2>Delete Company?</h2>

            <p>
              Are you sure you want to delete
              <strong> {deleteCompany.name}</strong>?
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
    </>
  )
}

export default Manufacturing
