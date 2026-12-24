import React from "react";

const Header = ({ userDetails, handleLogout }) => {
  return (
    <div className="HeaderContainer">
      <div className="logo">
        <img src="rajatflix.png" alt="RajatFlix logo" />
      </div>
      <div className="userDetailsRow">
        <img className="userImage" src={`${userDetails?.photo || ""}`} alt={userDetails?.name || "User"} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div className="username">{userDetails?.name}</div>
          <button className="logoutButton" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
      <div className="expiry-badge">Subscription valid till {userDetails?.expiryTime}</div>
    </div>
  );
};

export default Header;
