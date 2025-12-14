import React, { useEffect, useState } from "react";
import API_URL from "../config";
import "../styles/UsersTable.css";

function UserList() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    id: null,
    name: "",
    email: "",
    password: "",
    role: "",
    level: "",
    contactNumber: ""
  });
  const [editing, setEditing] = useState(false);

  // Fetch users
  const fetchUsers = () => {
    setLoading(true);
    setError(null);
    fetch(`${API_URL}/users`)
      .then(res => res.json())
      .then(data => { setUsers(data); setLoading(false); })
      .catch(err => { console.error(err); setError("Unable to load users"); setLoading(false); });
  };

  // Fetch roles
  useEffect(() => {
    fetch(`${API_URL}/roles`)
      .then(res => res.json())
      .then(data => setRoles(data))
      .catch(err => console.error("Error loading roles:", err));
  }, []);

  useEffect(() => { fetchUsers(); }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    // Reset level if role changes
    if (name === "role") {
      setForm(prev => ({ ...prev, level: "" }));
    }
  };

  const handleSubmit = e => {
    e.preventDefault();
    const url = editing ? `${API_URL}/users/${form.id}` : `${API_URL}/users`;
    const method = editing ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(() => {
        setForm({ id: null, name: "", email: "", password: "", role: "", level: "", contactNumber: "" });
        setEditing(false);
        fetchUsers();
      })
      .catch(err => { console.error(err); alert("Error saving user"); });
  };

  const handleEdit = user => {
    setForm({ ...user, password: "" });
    setEditing(true);
  };

  const handleDelete = id => {
    if (!window.confirm("Are you sure?")) return;
    fetch(`${API_URL}/users/${id}`, { method: "DELETE" })
      .then(res => res.json())
      .then(() => fetchUsers())
      .catch(err => { console.error(err); alert("Error deleting user"); });
  };

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>{error}</p>;

  // Get levels for selected role
  const availableLevels = form.role
    ? roles.find(r => r.role === form.role)?.levels || []
    : [];

  return (
    <div>
      <h2>{editing ? "Edit User" : "Add User"}</h2>
      <form onSubmit={handleSubmit} className="user-form">
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input name="password" placeholder="Password" type="password" value={form.password} onChange={handleChange} required={!editing} />

        <select name="role" value={form.role} onChange={handleChange} required>
          <option value="">Select Role</option>
          {roles.map((r, idx) => <option key={idx} value={r.role}>{r.role}</option>)}
        </select>

        <select name="level" value={form.level} onChange={handleChange} required>
          <option value="">Select Level</option>
          {availableLevels.map((l, idx) => <option key={idx} value={l}>{l}</option>)}
        </select>

        <input name="contactNumber" placeholder="Contact Number" value={form.contactNumber} onChange={handleChange} />
        <button type="submit">{editing ? "Update User" : "Add User"}</button>
        {editing && <button type="button" onClick={() => { setEditing(false); setForm({ id: null, name: "", email: "", password: "", role: "", level: "", contactNumber: "" }); }}>Cancel</button>}
      </form>

      <h2>Users</h2>
      {users.length === 0 ? <p>No users found.</p> :
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Role</th><th>Level</th><th>Contact</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.level}</td>
                <td>{u.contactNumber || "-"}</td>
                <td>
                  <button onClick={() => handleEdit(u)}>Edit</button>
                  <button onClick={() => handleDelete(u.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    </div>
  );
}

export default UserList;