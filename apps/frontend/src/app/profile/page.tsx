"use client";

import * as React from "react";
import Stream from "@/components/stream";
import Anomaly from "@/components/anomaly";
import { User } from "@/types/User";
import "@/styles/profile.scss";

const ProfilePage = () => {
  const [user, setUser] = React.useState<User | null>(null);
  const [isStream, setIsStream] = React.useState(true);

  const fetchUser = React.useCallback(async () => {
    const token = localStorage.getItem("token");

    const res = await fetch("http://myapp.local/db", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    console.log("data: ", data);
    setUser(data);
  }, []);

  React.useEffect(() => {
    const token = localStorage.getItem("token");

    const protocol = window.location.protocol === "https:" ? "wss" : "ws";

    const ws = new WebSocket(`${protocol}://myapp.local/ws?token=${token}`);

    ws.onopen = () => {
      console.log("WS connected");
      fetchUser();
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === "refresh") {
        fetchUser();
      }
    };

    ws.onclose = (e) => {
      console.log("WS closed", e.code, e.reason);
    };

    ws.onerror = (err) => {
      console.error(err);
    };

    return () => {
      console.log("WS cleanup");
      ws.close();
    };
  });

  const handleGenerate = async () => {
    const token = await localStorage.getItem("token");
    const res = await fetch("http://myapp.local/db/generate", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.text();
    if (data == "Success") {
      console.log("Success");
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <main className="profile_page">
      <div className="inner">
        <div className="buttons">
          <button
            className={`stream_butt ${isStream ? "active" : ""} `}
            onClick={() => setIsStream(true)}
          >
            Stream
          </button>

          <button
            className={`anomaly_butt ${!isStream ? "active" : ""} `}
            onClick={() => setIsStream(false)}
          >
            Anomaly
          </button>
        </div>
        {isStream ? (
          <Stream
            user={user}
            handlerCreate={() => {
              handleGenerate();
            }}
          />
        ) : (
          <Anomaly user={user} />
        )}
      </div>
    </main>
  );
};

export default ProfilePage;
