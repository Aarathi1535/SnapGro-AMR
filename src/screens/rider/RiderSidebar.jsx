import React from "react";
import "./RiderDashboard.css";

const RiderSidebar = ({ name, setActivePage, onChatToggle }) => {
  return (
    <aside className="rider-sidebar">
      <div className="sidebar-header">
        <h2>{name}</h2>
        <p className="rider-role">Rider</p>
      </div>
      <ul className="sidebar-menu">
        <li onClick={() => setActivePage("dashboard")}>
          <span className="menu-icon">🏠</span>
          <span>Dashboard</span>
        </li>
        <li onClick={() => setActivePage("profile")}>
          <span className="menu-icon">👤</span>
          <span>Profile</span>
        </li>
        <li onClick={() => setActivePage("orders")}>
          <span className="menu-icon">📦</span>
          <span>Order Management</span>
        </li>
        <li onClick={() => setActivePage("earnings")}>
          <span className="menu-icon">💰</span>
          <span>Earnings</span>
        </li>
        <li onClick={onChatToggle}>
          <span className="menu-icon">💬</span>
          <span>Chat with Admin</span>
        </li>
      </ul>
    </aside>
  );
};

export default RiderSidebar;
