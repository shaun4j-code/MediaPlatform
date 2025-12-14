import { useEffect, useState } from 'react';
import API_URL from './config';

function UsersManagement() {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [levels, setLevels] = useState([]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await fetch(`${API_URL}/api/roles`);
        const data = await res.json();
        setRoles(data);
      } catch (err) {
        console.error('Error fetching roles:', err);
      }
    };
    fetchRoles();
  }, []);

  const handleRoleChange = (e) => {
    const role = e.target.value;
    setSelectedRole(role);
    const roleObj = roles.find(r => r.role === role);
    setLevels(roleObj ? roleObj.levels : []);
  };

  return (
    <div>
      <h2>Add User</h2>
      <select value={selectedRole} onChange={handleRoleChange}>
        <option value="">Select Role</option>
        {roles.map(r => (
          <option key={r.role} value={r.role}>{r.role}</option>
        ))}
      </select>

      <select disabled={!selectedRole}>
        <option value="">Select Level</option>
        {levels.map(level => (
          <option key={level} value={level}>{level}</option>
        ))}
      </select>
    </div>
  );
}

export default UsersManagement;
