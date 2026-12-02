
import { NavLink, Outlet } from 'react-router-dom'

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

  const navLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`

  return (
    <div className="layout">

      {/* Main Header */}
      <header className="top-header">

        <h2 className="top-logo">
          AFRICA BUSINESS DIRECTORY
        </h2>

        <div className="header-user">
          <span>{loggedInUser?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>

      </header>

      {/* Horizontal Sub Header */}
      <nav className="sub-header">

        <NavLink to="/" end className={navLinkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/companies" className={navLinkClass}>
          All Companies
        </NavLink>

        {isAdmin && (
          <>
            <NavLink to="/users" className={navLinkClass}>
              Users
            </NavLink>

            <NavLink to="/import-excel" className={navLinkClass}>
              Import Excel
            </NavLink>

            <NavLink to="/settings" className={navLinkClass}>
              Settings
            </NavLink>
          </>
        )}

      </nav>

      {/* Main Content */}
      <main className="main-content">

        <Outlet
          context={{
            showForm,
            setShowForm
          }}
        />

      </main>

    </div>
  )
}

export default Layout
