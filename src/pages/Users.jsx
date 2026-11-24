
import { useState } from 'react'
import apiRequest from '../services/api'

function Users({
  users,
  setUsers,
  loggedInUser,
  usersLoading,
  usersError,
  onRetryUsers
}) {

  const [showForm, setShowForm] = useState(false)
  const [searchUser, setSearchUser] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [addingUser, setAddingUser] = useState(false)
  const [updatingUser, setUpdatingUser] = useState(false)
  const [deletingUserId, setDeletingUserId] = useState(null)

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Normal User',
    status: 'Active'
  })

  const [editUserId, setEditUserId] = useState(null)

  const resetForm = () => {
    setNewUser({
      name: '',
      email: '',
      password: '',
      role: 'Normal User',
      status: 'Active'
    })

    setEditUserId(null)
    setShowForm(false)
    setShowPassword(false)
  }

  // Add User
  const handleAddUser = async () => {
    if (addingUser) return

    if (
      !newUser.name.trim() ||
      !newUser.email.trim() ||
      !newUser.password.trim()
    ) {
      alert('Please fill all required fields.')
      return
    }

    try {
      setAddingUser(true)

      const response = await apiRequest('/users', {
        method: 'POST',
        body: JSON.stringify({
          ...newUser,
          name: newUser.name.trim(),
          email: newUser.email.trim()
        })
      })

      const user = {
        id: response.userId,
        name: newUser.name.trim(),
        email: newUser.email.trim(),
        role: newUser.role,
        status: 'Active'
      }

      setUsers(prev => [...prev, user])

      resetForm()
      setSearchUser('')

      alert('User added successfully!')

    } catch (error) {
      console.error('Add User Error:', error)
      alert(error.message || 'Unable to add user. Please try again.')

    } finally {
      setAddingUser(false)
    }
  }

  // Edit User
  const handleEditUser = (user) => {
    if (addingUser || updatingUser || deletingUserId !== null) return

    if (Number(user.id) === Number(loggedInUser?.id)) {
      alert('You cannot edit your own Admin account!')
      return
    }

    setEditUserId(user.id)

    setNewUser({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status || 'Active'
    })

    setShowPassword(false)
    setShowForm(true)
  }

  // Update User
  const handleUpdateUser = async () => {
    if (updatingUser) return

    if (!newUser.name.trim() || !newUser.email.trim()) {
      alert('Please fill Name and Email.')
      return
    }

    try {
      setUpdatingUser(true)

      const updateData = {
        name: newUser.name.trim(),
        email: newUser.email.trim(),
        role: newUser.role,
        status: newUser.status || 'Active'
      }

      if (newUser.password.trim()) {
        updateData.password = newUser.password
      }

      await apiRequest(`/users/${editUserId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      })

      setUsers(prev =>
        prev.map(user =>
          Number(user.id) === Number(editUserId)
            ? {
                ...user,
                ...updateData
              }
            : user
        )
      )

      resetForm()

      alert('User updated successfully!')

    } catch (error) {
      console.error('Update User Error:', error)
      alert(error.message || 'Unable to update user. Please try again.')

    } finally {
      setUpdatingUser(false)
    }
  }

  // Delete User
  const handleDeleteUser = async (user) => {
    if (deletingUserId !== null) return

    if (Number(user.id) === Number(loggedInUser?.id)) {
      alert('You cannot delete your own Admin account!')
      return
    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this user?'
    )

    if (!confirmDelete) return

    try {
      setDeletingUserId(user.id)

      await apiRequest(`/users/${user.id}`, {
        method: 'DELETE'
      })

      setUsers(prev =>
        prev.filter(item => Number(item.id) !== Number(user.id))
      )

      alert('User deleted successfully!')

    } catch (error) {
      console.error('Delete User Error:', error)
      alert(error.message || 'Unable to delete user. Please try again.')

    } finally {
      setDeletingUserId(null)
    }
  }

  // Search Users
  const filteredUsers = users.filter(user =>
    `${user.name || ''} ${user.email || ''}`
      .toLowerCase()
      .includes(searchUser.toLowerCase().trim())
  )

  return (
    <>
      <h1>User Management</h1>
      <p>Manage application users and their access permissions.</p>

      <div className="user-summary">
        <div className="user-stat-card">
          <h3>Total Users</h3>
          <h2>{users.length}</h2>
        </div>

        <div className="user-stat-card">
          <h3>Admin Users</h3>
          <h2>
            {users.filter(user => user.role === 'Admin').length}
          </h2>
        </div>

        <div className="user-stat-card">
          <h3>Normal Users</h3>
          <h2>
            {users.filter(user => user.role === 'Normal User').length}
          </h2>
        </div>
      </div>

      <div className="company-form">

        <button
          className="save-btn"
          type="button"
          disabled={
            usersLoading ||
            addingUser ||
            updatingUser ||
            deletingUserId !== null
          }
          onClick={() => {
            if (showForm) {
              resetForm()
            } else {
              setEditUserId(null)
              setNewUser({
                name: '',
                email: '',
                password: '',
                role: 'Normal User',
                status: 'Active'
              })
              setShowForm(true)
            }
          }}
        >
          + Add New User
        </button>

        {showForm && (
          <div className="user-form">

            <h3>{editUserId ? 'Edit User' : 'Add New User'}</h3>

            <input
              type="text"
              placeholder="Enter Full Name"
              value={newUser.name}
              disabled={addingUser || updatingUser}
              onChange={(e) =>
                setNewUser({ ...newUser, name: e.target.value })
              }
            />

            <input
              type="email"
              placeholder="Enter Email Address"
              value={newUser.email}
              disabled={addingUser || updatingUser}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
            />

            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={
                  editUserId
                    ? 'Enter New Password (Optional)'
                    : 'Enter Password'
                }
                value={newUser.password}
                disabled={addingUser || updatingUser}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
              />

              <button
                type="button"
                className="password-toggle-btn"
                disabled={addingUser || updatingUser}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            <select
              value={newUser.role}
              disabled={addingUser || updatingUser}
              onChange={(e) =>
                setNewUser({ ...newUser, role: e.target.value })
              }
            >
              <option value="Normal User">Normal User</option>
              <option value="Admin">Admin</option>
            </select>

            {editUserId && (
              <select
                value={newUser.status}
                disabled={updatingUser}
                onChange={(e) =>
                  setNewUser({ ...newUser, status: e.target.value })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            )}

            <div className="user-form-buttons">

              <button
                className="save-btn"
                type="button"
                disabled={addingUser || updatingUser}
                onClick={
                  editUserId
                    ? handleUpdateUser
                    : handleAddUser
                }
              >
                {addingUser
                  ? 'Saving...'
                  : updatingUser
                    ? 'Updating...'
                    : editUserId
                      ? 'Update User'
                      : 'Save User'}
              </button>

              <button
                className="cancel-user-btn"
                type="button"
                disabled={addingUser || updatingUser}
                onClick={resetForm}
              >
                Cancel
              </button>

            </div>
          </div>
        )}
      </div>

      <div className="users-table-wrapper">

        <h2>All Users</h2>

        <input
          type="text"
          className="user-search"
          placeholder="Search by name or email..."
          autoComplete="off"
          value={searchUser}
          disabled={usersLoading || Boolean(usersError)}
          onChange={(e) => setSearchUser(e.target.value)}
        />

        {usersLoading ? (
          <p>Loading users...</p>

        ) : usersError ? (
          <div role="alert">
            <p>{usersError}</p>

            <button
              className="save-btn"
              type="button"
              onClick={onRetryUsers}
            >
              Retry
            </button>
          </div>

        ) : (
          <table className="users-table">

            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.status}</td>

                  <td>
                    <button
                      className="edit-user-btn"
                      type="button"
                      disabled={
                        addingUser ||
                        updatingUser ||
                        deletingUserId !== null
                      }
                      onClick={() => handleEditUser(user)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-user-btn"
                      type="button"
                      disabled={
                        addingUser ||
                        updatingUser ||
                        deletingUserId !== null
                      }
                      onClick={() => handleDeleteUser(user)}
                    >
                      {deletingUserId === user.id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5">
                    {searchUser.trim()
                      ? 'No matching users found.'
                      : 'No users found.'}
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        )}
      </div>
    </>
  )
}

export default Users
