import { Button } from "@mui/material";
import VideoPlayer from "./video";
import React from "react";
import { User } from "@/types/User";
import DeleteIcon from "@mui/icons-material/Delete";

function Stream({
  user,
  handlerCreate,
}: {
  user: User;
  handlerCreate: () => void;
}) {
  const handleDelete = async (key: string) => {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `http://myapp.local/db/delete?key=${encodeURIComponent(key)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = res.text();
    console.log(data);
  };

  return (
    <main className="stream_main">
      <h2>Your keys:</h2>
      <div className="array">
        {user.available_key?.map((k) => (
          <div key={k.id} className="key_el">
            <div className="key_inner">
              <div className="key_pair">
                <h3>{k.key}</h3>
                <Button
                  className="key_del"
                  variant="outlined"
                  endIcon={<DeleteIcon />}
                  onClick={() => handleDelete(k.key)}
                />
              </div>
              {k.devices?.elements
                ? k.devices.elements.map((el, index) => {
                    if (el.type === "micro") {
                      const src = `http://hls.local/${el.data_url}/index.m3u8`;
                      return (
                        <div key={index} className="stream_block">
                          <VideoPlayer src={src} />
                        </div>
                      );
                    }
                  })
                : null}
            </div>
          </div>
        ))}
      </div>
      <Button className="key_add" onClick={handlerCreate}>
        Create key for connect
      </Button>
    </main>
  );
}

export default Stream;
