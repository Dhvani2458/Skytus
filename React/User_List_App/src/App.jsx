
import React, { useState } from "react";
import UserCard from "./components/UserCard";
import "./App.css";

const initialUsers = [
  {
    id: 1,
    name: "Aarav Patel",
    email: "aarav@gmail.com",
    role: "Administrator",
    active: true,
  },
  {
    id: 2,
    name: "Priya Sharma",
    email: "priya@gmail.com",
    role: "Developer",
    active: true,
  },
  {
    id: 3,
    name: "Rahul Mehta",
    email: "rahul@gmail.com",
    role: "Designer",
    active: false,
  },
  {
    id: 4,
    name: "Ananya Shah",
    email: "ananya@gmail.com",
    role: "Manager",
    active: true,
  },
];

function App() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Developer");
  const [showForm, setShowForm] = useState(false);

  // Toggle user status
  const toggleUser = (id) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id
          ? { ...user, active: !user.active }
          : user
      )
    );
  };

  // Delete user
  const deleteUser = (id) => {
    setUsers((prevUsers) =>
      prevUsers.filter((user) => user.id !== id)
    );
  };

  // Add new user
  const addUser = (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) return;

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      role,
      active: true,
    };

    setUsers((prevUsers) => [...prevUsers, newUser]);

    setName("");
    setEmail("");
    setRole("Developer");
    setShowForm(false);
  };

  // Search and filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Active" && user.active) ||
      (filter === "Inactive" && !user.active);

    return matchesSearch && matchesFilter;
  });

  const activeCount = users.filter((user) => user.active).length;
  const inactiveCount = users.length - activeCount;

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <p className="eyebrow">USER MANAGEMENT SYSTEM</p>
          <h1>Manage Your Team</h1>
          <p className="header-subtitle">
            Manage users, monitor activity and organize your team.
          </p>
        </div>

        <button
          className="add-main-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Close Form" : "+ Add New User"}
        </button>
      </header>

      <main className="main-content">
        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon purple">👥</span>
            <div>
              <p>Total Users</p>
              <h2>{users.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon green">✓</span>
            <div>
              <p>Active Users</p>
              <h2>{activeCount}</h2>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon orange">◷</span>
            <div>
              <p>Inactive Users</p>
              <h2>{inactiveCount}</h2>
            </div>
          </div>
        </section>

        {/* Add User Form */}
        {showForm && (
          <section className="form-section">
            <h2>Add New User</h2>

            <form onSubmit={addUser}>
              <input
                type="text"
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option>Developer</option>
                <option>Administrator</option>
                <option>Designer</option>
                <option>Manager</option>
              </select>

              <button type="submit" className="add-main-btn">
                Add User
              </button>
            </form>
          </section>
        )}

        {/* User List */}
        <section className="users-section">
          <div className="section-heading">
            <div>
              <h2>Team Members</h2>
              <p>View and manage all registered users.</p>
            </div>
            <span className="total-badge">
              {filteredUsers.length} Users
            </span>
          </div>

          {/* Search and Filters */}
          <div className="toolbar">
            <input
              type="search"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="filter-buttons">
              {["All", "Active", "Inactive"].map((item) => (
                <button
                  key={item}
                  className={filter === item ? "selected" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Rendering */}
          {filteredUsers.length > 0 ? (
            <div className="users-grid">
              {filteredUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onToggle={toggleUser}
                  onDelete={deleteUser}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h3>No users available</h3>
              <p>
                {users.length === 0
                  ? "Start by adding your first team member."
                  : "No users match your search or selected filter."}
              </p>
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>© 2026 User Management App | Built with React & Vite</p>
      </footer>
    </div>
  );
}

export default App;
