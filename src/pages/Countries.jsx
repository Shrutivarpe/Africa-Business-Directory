
import { useState } from 'react'
import { Link } from 'react-router-dom'

function Countries({ companies }) {
  const [selectedCountry, setSelectedCountry] = useState('')
  const [selectedType, setSelectedType] = useState('All')

  const countries = [...new Set(
    companies.map((company) => company.country).filter(Boolean)
  )]

  const filteredCompanies = companies.filter((company) =>
    company.country === selectedCountry &&
    (selectedType === 'All' || company.category === selectedType)
  )

  return (
    <>
      <h1>Countries</h1>
      <p>Explore companies country-wise across Africa.</p>

      <h2>Select Country</h2>

      <div className="country-list">
        {countries.length === 0 ? (
          <p>No countries available. Add companies first.</p>
        ) : (
          countries.map((country) => (
            <button
              key={country}
              onClick={() => {
                setSelectedCountry(country)
                setSelectedType('All')
              }}
            >
              {country}
            </button>
          ))
        )}
      </div>

      {selectedCountry && (
        <>
          <h2>{selectedCountry} Companies</h2>

          <select
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
          >
            <option value="All">All Companies</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Trading">Trading</option>
            <option value="Installation & Maintenance">
              Installation & Maintenance
            </option>
          </select>

          <div className="company-list">
            {filteredCompanies.length === 0 ? (
              <p>No companies found for this selection.</p>
            ) : (
              filteredCompanies.map((company) => (
                <div className="card" key={company.id}>
                  <h3>{company.name}</h3>
                  <p>Country: {company.country}</p>
                  <p>Category: {company.category}</p>

                  <Link
  to={`/company/${company.id}`}
  state={{ from: '/countries' }}
>
  View Company Profile →
</Link>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </>
  )
}

export default Countries
