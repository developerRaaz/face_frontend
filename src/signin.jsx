import React, { useState } from "react";

const Signin = () => {
  const [authMode, setAuthMode] = useState("login");
  const [mode, setMode] = useState("admin");
  const [usn, setUsn] = useState("");

  // ✅ Reusable input style
  const inputClass =
    "w-full mb-3 p-3 rounded bg-white/20 placeholder-gray-200 outline-none text-white";

  // ---------------- ADMIN SIGNUP ----------------
  const handleSignup = async () => {
    const username = document.querySelector("#signup-username").value;
    const email = document.querySelector("#signup-email").value;
    const password = document.querySelector("#signup-password").value;
    const retypePassword = document.querySelector("#signup-retype").value;

    if (password !== retypePassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("http://localhost:5001/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();
      if (response.ok) {
        alert("Signup successful!");
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Something went wrong!");
      console.error(err);
    }
  };

  // ---------------- ADMIN SIGNIN ----------------
  const handleSignin = async () => {
    const emailOrUsername = document.querySelector("#signin-email").value;
    const password = document.querySelector("#signin-password").value;

    if (emailOrUsername === "admin" && password === "admin123") {
      window.location.href = "/dashboard";
      return;
    }

    try {
      const response = await fetch("http://localhost:5001/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailOrUsername,
          password,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert("Signin successful!");
        window.location.href = "/dashboard";
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Signin failed!");
      console.error(err);
    }
  };

  // ---------------- STUDENT LOGIN ----------------
  const handleStudentLogin = async () => {
    try {
      const res = await fetch("http://localhost:5001/student-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ usn }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("usn", usn);
        window.location.href = "/student-dashboard";
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Student login failed!");
      console.error(err);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://d3fphkxyf5o5bm.cloudfront.net/image-resize/format=webp,w=1200/QwRY54Li1HMwD7oNfpMV0MGJjn9ZX599t3ikTDYEJS')",
      }}
    >
      {/* OVERLAY */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

      {/* GLASS CARD */}
      <div className="relative z-10 w-[95%] max-w-5xl flex rounded-3xl overflow-hidden shadow-2xl border border-white/20 backdrop-blur-xl bg-yellow/10">

        {/* LEFT PANEL */}
        <div className="hidden md:flex flex-col justify-between w-1/2 p-10 text-white bg-gradient-to-br from-blue-600/60 to-purple-600/60">
          <h1 className="text-3xl font-bold">Attendance System</h1>

          <div>
            <p className="text-4xl font-bold leading-snug">
              Welcome to <br />
              <span className="text-yellow-300">AMU</span>
            </p>
            <p className="mt-4 text-gray-200">
              Smart AI-based attendance tracking system
            </p>
          </div>

          <p className="text-sm text-gray-200">
            Dept. of Computer Science
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-full md:w-1/2 p-8 text-white">

          {/* MODE SWITCH */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => setMode("admin")}
              className={`flex-1 py-2 rounded-lg transition ${mode === "admin"
                ? "bg-blue-500 text-white shadow-lg"
                : "bg-white/20"
                }`}
            >
              Admin
            </button>

            <button
              onClick={() => setMode("student")}
              className={`flex-1 py-2 rounded-lg transition ${mode === "student"
                ? "bg-green-500 text-white shadow-lg"
                : "bg-white/20"
                }`}
            >
              Student
            </button>
          </div>

          {/* ADMIN */}
          {mode === "admin" && (
            <>
              <h2 className="text-2xl font-bold mb-4">
                {authMode === "login" ? "Admin Login" : "Admin Signup"}
              </h2>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setAuthMode("login")}
                  className={`flex-1 py-2 rounded ${authMode === "login" ? "bg-blue-500" : "bg-white/20"
                    }`}
                >
                  Login
                </button>

                <button
                  onClick={() => setAuthMode("signup")}
                  className={`flex-1 py-2 rounded ${authMode === "signup" ? "bg-blue-500" : "bg-white/20"
                    }`}
                >
                  Signup
                </button>
              </div>

              {authMode === "login" ? (
                <>
                  <input id="signin-email" placeholder="Email" className={inputClass} />
                  <input id="signin-password" type="password" placeholder="Password" className={inputClass} />

                  <button
                    onClick={handleSignin}
                    className="w-full bg-blue-600 py-3 rounded-lg font-semibold hover:scale-105 transition"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  <input id="signup-username" placeholder="Username" className={inputClass} />
                  <input id="signup-email" placeholder="Email" className={inputClass} />
                  <input id="signup-password" type="password" placeholder="Password" className={inputClass} />
                  <input id="signup-retype" type="password" placeholder="Retype Password" className={inputClass} />

                  <button
                    onClick={handleSignup}
                    className="w-full bg-blue-600 py-3 rounded-lg font-semibold hover:scale-105 transition"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </>
          )}

          {/* STUDENT */}
          {mode === "student" && (
            <>
              <h2 className="text-2xl font-bold mb-4">Student Login</h2>

              <input
                type="text"
                placeholder="Enter USN"
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                className={inputClass}
              />

              <button
                onClick={handleStudentLogin}
                className="w-full bg-green-600 py-3 rounded-lg font-semibold hover:scale-105 transition"
              >
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Signin;