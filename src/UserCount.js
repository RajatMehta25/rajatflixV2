import React, { useEffect, useState } from "react";
import { collection, getCountFromServer } from "firebase/firestore";
import { db } from "./firebase";

const UserCount = () => {
  const [count, setCount] = useState(null);

  useEffect(() => {
    let active = true;
    getCountFromServer(collection(db, "Users"))
      .then((snapshot) => {
        if (active) setCount(snapshot.data().count);
      })
      .catch((error) => console.warn("Unable to fetch user count:", error));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="glass-panel user-count">
      Registered Users :{" "}
      <span className="blinking-text">{count === null ? "—" : count.toLocaleString()}</span>
    </div>
  );
};

export default UserCount;
