import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import "./styles/App.css";

function App() {
  return (
    <Router>
      <div className="App">
        <header>
          <h1>Media Platform</h1>
          <nav>
            <Link to="/">Dashboard</Link>
            <Link to="/users">Users</Link>
          </nav>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;