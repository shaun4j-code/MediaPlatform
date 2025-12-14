import React, { useState, useEffect } from "react";
import API_URL from "../config";
import "../styles/AddUserForm.css";

const AddUserForm = () => {
  const [roles, setRoles] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    level: "",
    contactNumber: ""
  });

  useEffect(() => {
    fetch(`${API_URL}/api/roles`)
      .then(res => res.json())
      .then(data => setRoles(data));
  }, []);

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const result = await res.json();
      alert(result.message);
    } catch (err) {
      console.error(err);
      alert("Error adding user.");
    }
  };

  return (
    <form className="add-user-form" onSubmit={handleSubmit}>
      <input type="text" name="name" placeholder="Name" onChange={handleChange} required />
      <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
      <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
      <select name="role" onChange={handleChange} required>
        <option value="">Select role</option>
        {roles.map(r => (
          <option key={r.role} value={r.role}>{r.role}</option>
        ))}
      </select>
      {formData.role && (
        <select name="level" onChange={handleChange} required>
          <option value="">Select level</option>
          {roles.find(r => r.role === formData.role)?.levels.map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      )}
      <input type="text" name="contactNumber" placeholder="Contact Number" onChange={handleChange} />
      <button type="submit">Add User</button>
    </form>
  );
};

export default AddUserForm;