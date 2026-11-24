
import { useParams, Link, useLocation } from 'react-router-dom'


function CompanyProfile({ companies }) {

  const { id } = useParams()
  const location = useLocation()

  const backPath = location.state?.from || '/companies'

  const company = companies.find(
    (item) => item.id.toString() === id
  )

  if (!company) {
    return (
      <>
        <h1>Company Not Found</h1>
        <Link to="/companies">Back to All Companies</Link>
      </>
    )
  }

  return (
    <>
      <h1>{company.name}</h1>

      {company.logo && (
  <img
    src={`http://localhost:5001${company.logo}`}
    alt={`${company.name} Logo`}
    className="company-logo"
  />
)}

      {company.photos && company.photos.length > 0 && (
  <div className="company-gallery">
    <h2>Company Photos</h2>

    <div className="gallery-grid">
      {company.photos.map((photo, index) => (
        <img
          key={photo.id || index}
          src={`http://localhost:5001${photo.photo_url}`}
          alt={`${company.name} Photo ${index + 1}`}
        />
      ))}
    </div>
  </div>
)}

      <div className="card company-profile">

        <h2>Company Information</h2>

        <p><strong>Company Name:</strong> {company.name}</p>
        <p><strong>Country:</strong> {company.country}</p>
        <p><strong>City:</strong> {company.city}</p>

        <p className="company-address">
          <strong>Full Address:</strong> {company.address}
        </p>

        <p>
          <strong>Website:</strong>{' '}
          {company.website ? (
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Website
            </a>
          ) : (
            'Not Available'
          )}
        </p>

        <p><strong>Category:</strong> {company.category}</p>

        <h2>Contact Information</h2>

        <div className="company-contact-buttons">

          {company.phone && (
            <a
              href={`tel:${company.phone}`}
              className="contact-btn call-btn"
            >
              📞 Call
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

        </div>

      </div>

      <Link to={backPath}>← Back</Link>
    </>
  )
}

export default CompanyProfile
