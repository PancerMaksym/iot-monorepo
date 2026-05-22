"use client";
import { Button, TextField } from "@mui/material";
import * as React from "react";
import "@/styles/login.scss";
import { useRouter } from "next/navigation";

const Login = () => {
  const [login, setLogin] = React.useState(true);
  const router = useRouter();

  const handlerLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    try {
      e.preventDefault();

      const formData = new FormData(e.currentTarget);

      const res = await fetch("http://myapp.local/db/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login: formData.get("email"),
          password: formData.get("password"),
        }),
        credentials: "include",
      });
      console.log("Res: ", res);
      const data = await res.text();
      console.log("Token: ", data);

      if (res.ok) {
        localStorage.setItem("token", data);
        router.push("/profile");
      }
    } catch (error) {
      console.log("Login: Error: ", error);
    }
  };

  const handlerRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("http://myapp.local/db/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login: formData.get("email"),
          password: formData.get("password"),
        })
      });
      console.log("Res:", res);
      const data = await res.text();
      console.log("Data: ", data)
      
      if(res.ok && data === 'Success'){
        console.log('Success')
      }
      
    } catch (e) {
      console.log("error: ", e);
    }
  };

  return (
    <main className="login-page">
      <div className="login-button">
        <button
          className={login ? "active" : ""}
          onClick={() => setLogin(false)}
          disabled={!login}
        >
          Register
        </button>

        <button
          className={login ? "" : "active"}
          onClick={() => setLogin(true)}
          disabled={login}
        >
          Login
        </button>
      </div>

      {login ? (
        <form className='form login' onSubmit={handlerLogin}>
          <h2>Login</h2>

          <TextField name="email" label="Email" variant="outlined" />

          <TextField
            name="password"
            type="password"
            label="Password"
            variant="outlined"
          />

          <Button type="submit">Login</Button>
        </form>
      ) : (
        <form className='form register' onSubmit={handlerRegister}>
          <h2>Registration</h2>

          <TextField name="email" label="Email" variant="outlined" />

          <TextField
            name="password"
            type="password"
            label="Password"
            variant="outlined"
          />

          <TextField
            name="passwordRetry"
            type="password"
            label="Repeat password"
            variant="outlined"
          />

          <Button type="submit">Register</Button>
        </form>
      )}
    </main>
  );
};

export default Login;
