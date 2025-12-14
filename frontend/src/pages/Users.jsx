import React from "react";
import AddUserForm from "../components/AddUserForm";
import UsersTable from "../components/UsersTable";

const Users = () => {
  return (
    <div>
      <h2>Manage Users</h2>
      <AddUserForm />
      <UsersTable />
    </div>
  );
};

export default Users;