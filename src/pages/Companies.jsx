
import { useState } from 'react'
import { Link } from 'react-router-dom'

function Companies({
  companies,
  handleUpdateCompany,
  handleDeleteCompany
}) {
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [deleteCompany, setDeleteCompany] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const filteredCompanies = companies.filter((company) =>
    `${company.name || ''} ${company.country || ''} ${company.city || ''} ${company.category || ''} ${company.email || ''} ${company.phone || ''} ${company.whatsapp || ''}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase().trim())
  )

  const handleEditSubmit = async (event) => {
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
      description: formData.get('description')
    }

    await handleUpdateCompany(selectedCompany.id, updatedCompany)
    setSelectedCompany(null)
  }

  return (
    <>
      <h1>All Companies</h1>
      <p>View all registered companies across Africa.</p>

      <div className="company-search">
        <input
          type="text"
          placeholder="Search by company name, country, city, category..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      <p>
        Showing {filteredCompanies.length} of {companies.length} companies
      </p>

      <div className="company-list">
        {companies.length === 0 ? (
          <p>No companies registered yet.</p>
        ) : filteredCompanies.length === 0 ? (
          <p>No companies found. Try another search.</p>
        ) : (
          filteredCompanies.map((company) => (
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

              <p>
                Website:{' '}
                {company.website ? (
                  <a
                    href={
                      company.website.startsWith('http')
                        ? company.website
                        : `https://${company.website}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit Website
                  </a>
                ) : (
                  'Not Available'
                )}
              </p>

              <p>Category: {company.category}</p>

              <div className="company-contact-buttons">
                {company.phone && (
                  <a
                    href={`tel:${company.phone}`}
                    className="contact-btn call-btn"
                  >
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

              <Link to={`/company/${company.id}`}>
                View Company Profile →
              </Link>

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

              {selectedCompany?.id === company.id && (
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
                    <input name="whatsapp" type="tel" defaultValue={company.whatsapp || ''} />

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

      {deleteCompany && (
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

export default Companies
