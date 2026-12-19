
import { useEffect, useState } from 'react'
import './App.css'
const API = 'https://employee-management-system-1-vk9c.onrender.com/api/employees';

const emptyForm = {
  name: '',
  department: '',
  role: '',
  salary: '',
  joinDate: ''
}

function App() {
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [sortOrder, setSortOrder] = useState('newest')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [activeMenu, setActiveMenu] = useState('dashboard')

  // Sidebar Navigation
  const scrollToSection = (sectionId, menuName) => {
    setActiveMenu(menuName)

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  // Show Notification
  const showMessage = (text, type = 'success') => {
    setMessage(text)
    setMessageType(type)
  }

  // Fetch Employees
  const fetchEmployees = async () => {
    try {
      const response = await fetch(API)

      if (!response.ok) {
        throw new Error('Unable to load employees.')
      }

      const data = await response.json()
      setEmployees(data)

    } catch (error) {
      showMessage('Server connection failed. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  // Form Validation
  const validateForm = () => {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = 'Employee name is required.'
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'Name must contain at least 2 characters.'
    }

    if (!form.department.trim()) {
      newErrors.department = 'Department is required.'
    }

    if (!form.role.trim()) {
      newErrors.role = 'Employee role is required.'
    }

    const salary = Number(form.salary)

    if (!form.salary.trim()) {
      newErrors.salary = 'Salary is required.'
    } else if (!Number.isFinite(salary) || salary <= 0) {
      newErrors.salary = 'Salary must be greater than 0.'
    }

    if (!form.joinDate) {
      newErrors.joinDate = 'Joining date is required.'
    } else if (Number.isNaN(Date.parse(form.joinDate))) {
      newErrors.joinDate = 'Please enter a valid joining date.'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  // Open Add Form
  const openAddForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setErrors({})
    setMessage('')
    setShowForm(true)
  }

  // Close Form
  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setErrors({})
  }

  // Add or Update Employee
  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!validateForm()) return

    setSubmitting(true)

    try {
      const wasEditing = Boolean(editingId)

      const response = await fetch(
        wasEditing ? `${API}/${editingId}` : API,
        {
          method: wasEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: form.name.trim(),
            department: form.department.trim(),
            role: form.role.trim(),
            salary: Number(form.salary),
            joinDate: form.joinDate
          })
        }
      )

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message || 'Unable to save employee.')
      }

      closeForm()

      showMessage(
        wasEditing
          ? 'Employee updated successfully!'
          : 'Employee added successfully!',
        'success'
      )

      await fetchEmployees()

    } catch (error) {
      showMessage(error.message || 'Server connection failed.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Edit Employee
  const handleEdit = (emp) => {
    setForm({
      name: emp.name,
      department: emp.department,
      role: emp.role,
      salary: String(emp.salary),
      joinDate: emp.joinDate
        ? new Date(emp.joinDate).toISOString().split('T')[0]
        : ''
    })

    setEditingId(emp._id)
    setErrors({})
    setMessage('')
    setShowForm(true)
  }

  // Open Delete Confirmation
  const handleDelete = (id) => {
    setDeleteId(id)
  }

  // Confirm Delete
  const confirmDelete = async () => {
    if (!deleteId) return

    setDeleting(true)

    try {
      const response = await fetch(`${API}/${deleteId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Could not delete employee.')
      }

      setDeleteId(null)
      showMessage('Employee deleted successfully!', 'success')

      await fetchEmployees()

    } catch (error) {
      setDeleteId(null)
      showMessage(error.message || 'Could not delete employee.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  // Search Employees
  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.department.toLowerCase().includes(search.toLowerCase()) ||
    emp.role.toLowerCase().includes(search.toLowerCase())
  )

  // Sort Employees
  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    if (sortOrder === 'name') {
      return a.name.localeCompare(b.name)
    }

    if (sortOrder === 'salary') {
      return Number(b.salary) - Number(a.salary)
    }

    return new Date(b.joinDate) - new Date(a.joinDate)
  })

  // Dashboard Statistics
  const averageSalary = employees.length
    ? Math.round(
        employees.reduce(
          (sum, emp) => sum + Number(emp.salary), 0
        ) / employees.length
      )
    : 0

  const departments = new Set(
    employees.map(emp => emp.department)
  ).size

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>EMS<span>.</span></h2>

        <p className="menu-title">MENU</p>

        <div
          className={`menu ${activeMenu === 'dashboard' ? 'active' : ''}`}
          onClick={() => scrollToSection('dashboard-top', 'dashboard')}
        >
          ▦ Dashboard
        </div>

        <div
          className={`menu ${activeMenu === 'employees' ? 'active' : ''}`}
          onClick={() => scrollToSection('employees-section', 'employees')}
        >
          ♙ Employees
        </div>

        <div
          className={`menu ${activeMenu === 'settings' ? 'active' : ''}`}
          onClick={() => scrollToSection('settings-section', 'settings')}
        >
          ⚙ Settings
        </div>

        <div className="sidebar-bottom">
          Employee Management System
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main" id="dashboard-top">

        {/* HEADER */}
        <header className="topbar">
          <div>
            <h1>Employee Dashboard</h1>
            <p>Welcome back! Here's your workforce overview.</p>
          </div>

          <div className="admin">
            <span>●</span> Admin
          </div>
        </header>

        {/* NOTIFICATION */}
        {message && (
          <div className={`status-message ${messageType}`}>
            <span>{message}</span>
            <button onClick={() => setMessage('')}>×</button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="stats">

          <div className="stat-card">
            <div className="stat-icon purple">♙</div>
            <p>Total Employees</p>
            <h2>{employees.length}</h2>
            <span>Currently registered</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">▦</div>
            <p>Departments</p>
            <h2>{departments}</h2>
            <span>Active departments</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">₹</div>
            <p>Average Salary</p>
            <h2>₹{averageSalary.toLocaleString('en-IN')}</h2>
            <span>Average employee salary</span>
          </div>

        </section>

        {/* EMPLOYEE SECTION */}
        <section className="employee-section" id="employees-section">

          <div className="section-heading">
            <div>
              <h2>All Employees</h2>
              <p>Manage and monitor your team members</p>
            </div>

            <div className="actions">

              <input
                type="text"
                placeholder="Search employees..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value)}
                className="sort-select"
              >
                <option value="newest">Newest First</option>
                <option value="name">Name A-Z</option>
                <option value="salary">Highest Salary</option>
              </select>

              <button className="add-btn" onClick={openAddForm}>
                + Add Employee
              </button>

            </div>
          </div>

          {/* EMPLOYEE TABLE */}
          <div className="table-wrapper">
            <table>

              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Salary</th>
                  <th>Join Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      Loading employees...
                    </td>
                  </tr>
                ) : sortedEmployees.length > 0 ? (

                  sortedEmployees.map(emp => (
                    <tr key={emp._id}>

                      <td>
                        <div className="employee-name">
                          <div className="avatar">
                            {emp.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{emp.name}</span>
                        </div>
                      </td>

                      <td>
                        <span className="department-tag">
                          {emp.department}
                        </span>
                      </td>

                      <td>{emp.role}</td>

                      <td>
                        ₹{Number(emp.salary).toLocaleString('en-IN')}
                      </td>

                      <td>
                        {new Date(emp.joinDate).toLocaleDateString('en-IN')}
                      </td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(emp)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(emp._id)}
                        >
                          Delete
                        </button>
                      </td>

                    </tr>
                  ))

                ) : (

                  <tr>
                    <td colSpan="6" className="empty">
                      No employees found.
                    </td>
                  </tr>

                )}

              </tbody>
            </table>
          </div>

          <div className="table-footer">
            Showing {sortedEmployees.length} of {employees.length} employees
          </div>

        </section>

        {/* SETTINGS SECTION */}
        <section
          id="settings-section"
          style={{
            marginTop: '32px',
            padding: '32px',
            background: '#ffffff',
            borderRadius: '24px',
            boxShadow: '0 8px 30px rgba(25, 20, 50, 0.04)',
            scrollMarginTop: '24px'
          }}
        >
          <div style={{ marginBottom: '26px' }}>
            <h2 style={{ margin: 0, fontSize: '26px', color: '#171426' }}>
              Settings
            </h2>
            <p style={{ margin: '8px 0 0', color: '#92919f' }}>
              Manage your application preferences and account information.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '20px'
            }}
          >
            <div
              style={{
                padding: '24px',
                border: '1px solid #eeeaf5',
                borderRadius: '18px',
                background: '#fcfbff'
              }}
            >
              <div style={{ fontSize: '13px', color: '#8b879b', marginBottom: '10px' }}>
                ACCOUNT PROFILE
              </div>
              <h3 style={{ margin: '0 0 8px', color: '#211b35' }}>Admin</h3>
              <p style={{ margin: 0, color: '#92919f', fontSize: '14px' }}>
                Administrator account
              </p>
            </div>

            <div
              style={{
                padding: '24px',
                border: '1px solid #eeeaf5',
                borderRadius: '18px',
                background: '#fcfbff'
              }}
            >
              <div style={{ fontSize: '13px', color: '#8b879b', marginBottom: '10px' }}>
                APPLICATION
              </div>
              <h3 style={{ margin: '0 0 8px', color: '#211b35' }}>
                Employee Management System
              </h3>
              <p style={{ margin: 0, color: '#92919f', fontSize: '14px' }}>
                Manage employees, departments and salary records.
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: '20px',
              padding: '24px',
              border: '1px solid #eeeaf5',
              borderRadius: '18px'
            }}
          >
            <h3 style={{ margin: '0 0 8px', color: '#211b35' }}>Employee data</h3>
            <p style={{ margin: '0 0 18px', color: '#92919f', fontSize: '14px' }}>
              Refresh the employee list from the connected server.
            </p>
            <button
              type="button"
              className="add-btn"
              onClick={fetchEmployees}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh Employee Data'}
            </button>
          </div>
        </section>
      </main>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeForm()
          }}
        >

          <form
            className="employee-modal"
            onSubmit={handleSubmit}
            noValidate
          >

            <div className="modal-header">
              <div>
                <h2>
                  {editingId ? 'Edit Employee' : 'Add New Employee'}
                </h2>
                <p>Enter employee information below.</p>
              </div>

              <button
                type="button"
                className="close-btn"
                onClick={closeForm}
              >
                ×
              </button>
            </div>

            <label>Employee Name</label>
            <input
              type="text"
              placeholder="Enter full name"
              value={form.name}
              onChange={e => {
                setForm({ ...form, name: e.target.value })
                setErrors({ ...errors, name: '' })
              }}
            />
            {errors.name && (
              <p className="field-error">{errors.name}</p>
            )}

            <label>Department</label>
            <input
              type="text"
              placeholder="e.g. IT, HR, Finance"
              value={form.department}
              onChange={e => {
                setForm({ ...form, department: e.target.value })
                setErrors({ ...errors, department: '' })
              }}
            />
            {errors.department && (
              <p className="field-error">{errors.department}</p>
            )}

            <label>Role</label>
            <input
              type="text"
              placeholder="Enter job role"
              value={form.role}
              onChange={e => {
                setForm({ ...form, role: e.target.value })
                setErrors({ ...errors, role: '' })
              }}
            />
            {errors.role && (
              <p className="field-error">{errors.role}</p>
            )}

            <label>Salary (₹)</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter salary"
              value={form.salary}
              onChange={e => {
                setForm({ ...form, salary: e.target.value })
                setErrors({ ...errors, salary: '' })
              }}
            />
            {errors.salary && (
              <p className="field-error">{errors.salary}</p>
            )}

            <label>Joining Date</label>
            <input
              type="date"
              value={form.joinDate}
              onChange={e => {
                setForm({ ...form, joinDate: e.target.value })
                setErrors({ ...errors, joinDate: '' })
              }}
            />
            {errors.joinDate && (
              <p className="field-error">{errors.joinDate}</p>
            )}

            <div className="modal-actions">

              <button
                type="button"
                className="cancel-btn"
                onClick={closeForm}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="add-btn"
                disabled={submitting}
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update Employee'
                    : 'Save Employee'}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION */}
      {deleteId && (
        <div
          className="delete-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setDeleteId(null)
            }
          }}
        >

          <div className="delete-modal">

            <div className="delete-icon">
              <span>!</span>
            </div>

            <h2>Are you sure?</h2>

            <p>
              Are you sure you want to delete this employee?
              This action cannot be undone.
            </p>

            <div className="delete-modal-actions">

              <button
                className="delete-cancel-btn"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default App
