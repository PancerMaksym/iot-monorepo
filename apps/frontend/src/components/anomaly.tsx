import React from "react";
import { User } from "@/types/User";
import { Button } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

function Anomaly({ user }: { user: User }) {
  const handleDelete = async (key: string, path: string) => {
    const res = await fetch(
      `http://myapp.local/db/anomaly/delete?key=${encodeURIComponent(key)}&path=${encodeURIComponent(path)}`,
      {
        method: "DELETE",
      },
    );

    if (!res.ok) {
      console.log("HTTP error:", res.status);
      return;
    }

    const data = await res.json();
    if (data == "Success") {
      console.log("Succes");
    } else {
      console.log("Error");
    }
  };

  return (
    <main className="anomaly_main">
      <h2>Your keys:</h2>
      <div className="array">
        {user.available_key?.map((k) => (
          <div key={k.id} className="key_el">
            <div className="key_inner">
              <h3>{k.key}</h3>
              <div className="array">
                {k.devices?.anomaly
                  ? k.devices.anomaly?.map((el, index) => {
                      const src = `http://myapp.local/ml/anomaly${el.path}`;
                      return (
                        <div key={index} className="key_pair">
                          <audio controls className="audio">
                            <source src={src} type="audio/wav" />
                          </audio>
                          <Button
                            className="anomaly_delete"
                            variant="outlined"
                            endIcon={<DeleteIcon />}
                            onClick={() => handleDelete(k.key, el.path)}
                          />
                        </div>
                      );
                    })
                  : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Anomaly;
