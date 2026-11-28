import React, { useState } from 'react';
import service from './service.js';

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    try {
      if (isRegister) {
        await service.register(username, password);
        setMessage("נרשמת בהצלחה! עכשיו אפשר להתחבר.");
        setIsRegister(false);
      } else {
        await service.login(username, password);
        onLogin();
      }
    } catch (err) {
      if (err.response && err.response.status === 409)
        setMessage("שם המשתמש כבר תפוס");
      else if (err.response && err.response.status === 401)
        setMessage("שם משתמש או סיסמה שגויים");
      else
        setMessage("אירעה שגיאה, נסי שוב");
    }
  }

  return (
    <section className="todoapp">
      <header className="header">
        <h1>{isRegister ? "הרשמה" : "התחברות"}</h1>
        <form onSubmit={handleSubmit}>
          <input className="new-todo" placeholder="שם משתמש"
            value={username} onChange={(e) => setUsername(e.target.value)} />
          <input className="new-todo" type="password" placeholder="סיסמה"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" style={{ width: "100%", padding: 12 }}>
            {isRegister ? "הירשם" : "התחבר"}
          </button>
        </form>
      </header>
      {message && <p style={{ padding: 12, textAlign: "center" }}>{message}</p>}
      <p style={{ padding: 12, textAlign: "center" }}>
        <button onClick={() => { setIsRegister(!isRegister); setMessage(""); }}>
          {isRegister ? "כבר יש לך משתמש? להתחברות" : "משתמשת חדשה? להרשמה"}
        </button>
      </p>
    </section>
  );
}

export default Auth;