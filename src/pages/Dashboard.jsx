
import { useState } from 'react'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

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

function Dashboard({
  companies,
  showForm,
  setShowForm,
  handleAddCompany,
  loggedInUser,
  companiesLoading,
  companiesError
}) {
  const isAdmin = loggedInUser?.role === 'Admin'

  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')

  const totalCountries = new Set(
    companies.map(company => company.country).filter(Boolean)
  ).size

  const getCategoryCount = category => {
    return companies.filter(
      company =>
        String(company.category || '').trim().toLowerCase() ===
        category.toLowerCase()
    ).length
  }

  const manufacturingCount = getCategoryCount('Manufacturing')
  const tradingCount = getCategoryCount('Trading')

  const categoryData = [
    { name: 'Manufacturing', value: manufacturingCount },
    { name: 'Trading', value: tradingCount }
  ].filter(item => item.value > 0)

  const COLORS = ['#4e79a7', '#f28e2b']

  const handleCategoryChange = event => {
    setSelectedCategory(event.target.value)
    setSelectedSubcategory('')
  }

  const handleFormSubmit = event => {
    event.preventDefault()

    if (!selectedCategory || !selectedSubcategory) {
      alert('Please select Category and Subcategory.')
      return
    }

    handleAddCompany(event)

    setSelectedCategory('')
    setSelectedSubcategory('')
  }

  return (
    <div className="dashboard-page">

      <div className="add-company-section">
        <h2>Company Management</h2>

        {isAdmin && (
          <button
            type="button"
            className="add-btn"
            onClick={() => setShowForm(!showForm)}
          >
            + Add New Company
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form className="company-form" onSubmit={handleFormSubmit}>
          <h2>Add New Company</h2>

          <input name="name" type="text" placeholder="Company Name" required />
          <input name="country" type="text" placeholder="Country" required />
          <input name="address" type="text" placeholder="Full Company Address" />
          <input name="website" type="url" placeholder="Company Website (https://example.com)" />
          <input name="city" type="text" placeholder="City" />
          <input name="email" type="email" placeholder="Email Address" />
          <input name="phone" type="tel" placeholder="Phone Number" />
          <input name="whatsapp" type="tel" placeholder="WhatsApp Number" />

          <label>Company Logo</label>
          <input name="logo" type="file" accept="image/*" />

          <label>Company Photos</label>
          <input name="photos" type="file" accept="image/*" multiple />

          <select
            name="category"
            value={selectedCategory}
            onChange={handleCategoryChange}
            required
          >
            <option value="">Select Company Category</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Trading">Trading</option>
          </select>

          <select
            name="subcategory"
            value={selectedSubcategory}
            onChange={event => setSelectedSubcategory(event.target.value)}
            required
            disabled={!selectedCategory}
          >
            <option value="">
              {selectedCategory
                ? 'Select Subcategory'
                : 'First Select Company Category'}
            </option>

            {(subcategories[selectedCategory] || []).map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button type="submit" className="save-btn">
            Save Company
          </button>
        </form>
      )}

      {companiesLoading ? (
        <p>Loading company data...</p>
      ) : companiesError ? (
        <p role="alert">{companiesError}</p>
      ) : (
        <>
          <div className="dashboard">

            <div className="card">
              <h3>Total Companies</h3>
              <p>{companies.length}</p>
            </div>

            <div className="card">
              <h3>Total Countries</h3>
              <p>{totalCountries}</p>
            </div>

            <div className="card">
              <h3>Manufacturing Companies</h3>
              <p>{manufacturingCount}</p>
            </div>

            <div className="card">
              <h3>Trading Companies</h3>
              <p>{tradingCount}</p>
            </div>

          </div>

          <div className="card chart-card category-chart-card">
            <h2>Category-wise Distribution</h2>

            <div className="category-chart-content">

              <div className="category-pie">
                {categoryData.length === 0 ? (
                  <p>No category data available.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={105}
                        label
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="category-explanation">

                <div className="category-info">
                  <span className="category-dot manufacturing-dot"></span>
                  <div>
                    <h3>Manufacturing</h3>
                    <p>Companies involved in production and processing of goods.</p>
                    <strong>{manufacturingCount} Companies</strong>
                  </div>
                </div>

                <div className="category-info">
                  <span className="category-dot trading-dot"></span>
                  <div>
                    <h3>Trading</h3>
                    <p>Companies involved in buying, selling and distribution of products.</p>
                    <strong>{tradingCount} Companies</strong>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </>
      )}

    </div>
  )
}

export default Dashboard
