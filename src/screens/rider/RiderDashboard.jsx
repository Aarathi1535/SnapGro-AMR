// RiderDashboard.jsx
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import ChatRider from "./ChatRider";
import RiderProfile from "./RiderProfile";
import RiderOrders from "./RiderOrders";
import RiderEarnings from "./RiderEarnings";
import { supabase } from "../supabase";
import "./RiderDashboard.css";

const RiderDashboard = ({ currentUser: propCurrentUser }) => {
  const location = useLocation();
  const currentUser =
    propCurrentUser || (location.state && location.state.currentUser);

  const [activePage, setActivePage] = useState("dashboard");
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    if (currentUser) {
      fetchAvailability();
    }
  }, [currentUser]);

  // ✅ Fetch rider availability
  const fetchAvailability = async () => {
    try {
      const { data, error } = await supabase
        .from("platform_riders")
        .select("*")
        .eq("id", currentUser.id)
        .single();

      if (!error && data) {
        if (data.hasOwnProperty("is_online")) {
          setIsOnline(data.is_online);
        } else if (data.hasOwnProperty("status")) {
          setIsOnline(data.status === "online");
        } else {
          setIsOnline(false);
        }
      }
    } catch (err) {
      console.error("Error fetching availability:", err);
      setIsOnline(false);
    }
  };

  // ✅ Toggle availability
  const toggleAvailability = async () => {
    const newStatus = !isOnline;

    try {
      const { data: riderData, error: fetchError } = await supabase
        .from("platform_riders")
        .select("*")
        .eq("id", currentUser.id)
        .single();

      if (fetchError) {
        console.error("Error fetching rider data:", fetchError);
        alert("Failed to update status.");
        return;
      }

      let updateData = {};
      if (riderData.hasOwnProperty("is_online")) {
        updateData.is_online = newStatus;
      } else if (riderData.hasOwnProperty("status")) {
        updateData.status = newStatus ? "online" : "offline";
      } else {
        setIsOnline(newStatus);
        alert(
          `Status changed to ${
            newStatus ? "Online" : "Offline"
          }, but not saved in DB.`
        );
        return;
      }

      const { error: updateError } = await supabase
        .from("platform_riders")
        .update(updateData)
        .eq("id", currentUser.id);

      if (!updateError) {
        setIsOnline(newStatus);
      } else {
        console.error("Update error:", updateError);
        alert("Failed to update status.");
      }
    } catch (err) {
      console.error("Error updating availability:", err);
      alert("Failed to update status.");
    }
  };

  if (!currentUser) {
    return <div className="error">No rider user info found.</div>;
  }

  // ✅ Page Renderer
  const renderContent = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <div>
            <h1>Welcome, {currentUser.name}!</h1>
            <div style={{ marginTop: "2rem" }}>
              <p>
                <strong>Email:</strong> {currentUser.email}
              </p>
              <p>
                <strong>Location:</strong> {currentUser.location}
              </p>
              <p className="status-active">
                Status:{" "}
                <strong style={{ color: isOnline ? "green" : "red" }}>
                  {isOnline ? "Online" : "Offline"}
                </strong>
              </p>
              <button
                onClick={toggleAvailability}
                style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}
              >
                {isOnline ? "Go Offline" : "Go Online"}
              </button>
            </div>
          </div>
        );
      case "profile":
        return <RiderProfile />;
      case "orders":
        return (
          <div>
            <h2>Order Management</h2>
            <RiderOrders riderId={currentUser.id} />
          </div>
        );
      case "earnings":
        return <RiderEarnings />;
      case "chat":
        return (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <ChatRider
              currentUser={currentUser}
              onClose={() => setActivePage("dashboard")}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="rider-dashboard-container"
      style={{ minHeight: "100vh", display: "flex", backgroundColor: "#d8e9fe" }}
    >
      {/* Sidebar */}
      <div className="rider-sidebar open" style={{ position: "relative", left: 0 }}>
        <div style={{ fontWeight: "bold", fontSize: "1.3rem", marginBottom: "2rem" }}>
          Rider
        </div>
        <ul className="rider-menu-items">
          <li onClick={() => setActivePage("dashboard")} style={{ fontWeight: activePage === "dashboard" ? "bold" : undefined }}>
            Dashboard
          </li>
          <li onClick={() => setActivePage("profile")} style={{ fontWeight: activePage === "profile" ? "bold" : undefined }}>
            Profile
          </li>
          <li onClick={() => setActivePage("orders")} style={{ fontWeight: activePage === "orders" ? "bold" : undefined }}>
            Order Management
          </li>
          <li onClick={() => setActivePage("earnings")} style={{ fontWeight: activePage === "earnings" ? "bold" : undefined }}>
            Earnings
          </li>
          <li
            onClick={() => setActivePage("chat")}
            style={{
              color: activePage === "chat" ? "#4cc9f0" : undefined,
              fontWeight: activePage === "chat" ? "bold" : undefined,
            }}
          >
            Chat with Admin
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: "2rem", backgroundColor: "#d8e9fe" }}>
        {renderContent()}
      </div>
    </div>
  );
};

export default RiderDashboard;
