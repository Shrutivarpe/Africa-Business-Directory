
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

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

  const totalCountries = new Set(
    companies.map(company => company.country).filter(Boolean)
  ).size

  const getCategoryCount = (category) => {
    return companies.filter(
      company =>
        String(company.category || '').trim().toLowerCase() ===
        category.toLowerCase()
    ).length
  }

  const manufacturingCount = getCategoryCount('Manufacturing')
  const tradingCount = getCategoryCount('Trading')
  const installationCount = getCategoryCount('Installation & Maintenance')

  // Category-wise chart data
  const categoryData = [
    { name: 'Manufacturing', value: manufacturingCount },
    { name: 'Trading', value: tradingCount },
    { name: 'Installation & Maintenance', value: installationCount }
  ].filter(item => item.value > 0)

  const COLORS = [
    '#4e79a7',
    '#f28e2b',
    '#59a14f',
    '#e15759',
    '#af7aa1',
    '#76b7b2',
    '#edc949'
  ]

  return (
    <div className="dashboard-page">

      <h1>Africa Business Directory</h1>
      <p>Find Business Companies Across Africa</p>

      <h2>Dashboard Overview</h2>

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
        <form className="company-form" onSubmit={handleAddCompany}>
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

          <select name="category" defaultValue="" required>
            <option value="" disabled>Select Company Category</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Trading">Trading</option>
            <option value="Installation & Maintenance">
              Installation & Maintenance
            </option>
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

            <div className="card">
              <h3>Installation & Maintenance</h3>
              <p>{installationCount}</p>
            </div>

          </div>

          <div className="card chart-card category-chart-card">

            <h2>Category-wise Distribution</h2>

            <div className="category-chart-content">

              {/* Left Side - Pie Chart */}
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

              {/* Right Side - Explanation */}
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

                <div className="category-info">
                  <span className="category-dot installation-dot"></span>
                  <div>
                    <h3>Installation & Maintenance</h3>
                    <p>Companies providing installation, repair and maintenance services.</p>
                    <strong>{installationCount} Companies</strong>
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
