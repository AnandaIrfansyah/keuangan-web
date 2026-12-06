import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="container">
      <div className="card">
        <h1>Halo, {user.name}</h1>
        <button className="btn" onClick={logout}>
          Keluar
        </button>
      </div>
    </div>
  );
}