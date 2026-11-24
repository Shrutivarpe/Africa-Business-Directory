
import { Link, Outlet } from 'react-router-dom'

function Layout({ showForm, setShowForm, loggedInUser, setLoggedInUser }) {

  const isAdmin = loggedInUser?.role === 'Admin'

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to logout?')

    if (confirmLogout) {
      localStorage.removeItem('rememberedUser')
      localStorage.removeItem('authToken')

      sessionStorage.removeItem('loggedInUser')
      sessionStorage.removeItem('authToken')

      setLoggedInUser(null)
    }
  }

  return (
    <div className="layout">

      <header className="top-header">
        <h2 className="top-logo">AFRICA BUSINESS DIRECTORY</h2>

        <div className="header-user">
          <span>{loggedInUser?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="main-area">

        <aside className="sidebar">
          <nav>
            <Link to="/">Dashboard</Link>
            <Link to="/companies">All Companies</Link>
            <Link to="/countries">Countries</Link>
            <Link to="/manufacturing">Manufacturing</Link>
            <Link to="/trading">Trading</Link>
            <Link to="/installation-maintenance">Installation & Maintenance</Link>

            {isAdmin && (
              <>
                <Link to="/import-excel">Import Excel</Link>
                <Link to="/users">Users</Link>
              </>
            )}

            <Link to="/settings">Settings</Link>
          </nav>
        </aside>

        <main className="main-content">
          <Outlet
            context={{
              showForm,
              setShowForm
            }}
          />
        </main>

      </div>

    </div>
  )
}

export default Layout
