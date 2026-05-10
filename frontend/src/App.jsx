import { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, useNavigate, Link, Navigate } from 'react-router-dom';

const API_URL = 'http://localhost:5217/api';

// Interceptor para enviar el token en cada petición
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- COMPONENTE DE RUTA PRIVADA ---
// Si no hay token, redirige al Login automáticamente
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" />;
};

function Register() {
  const [formData, setFormData] = useState({ Name: '', Email: '', Password: '' });
  const navigate = useNavigate();
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/auth/register`, formData);
      alert("¡Usuario creado!");
      navigate('/');
    } catch { alert("Error al registrar"); }
  };
  return (
    <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#242424', color: 'white', minHeight: '100vh' }}>
      <h2>Registro</h2>
      <form onSubmit={handleRegister}>
        <input placeholder="Nombre" required onChange={e => setFormData({...formData, Name: e.target.value})} /><br/><br/>
        <input type="email" placeholder="Email" required onChange={e => setFormData({...formData, Email: e.target.value})} /><br/><br/>
        <input type="password" placeholder="Pass" required onChange={e => setFormData({...formData, Password: e.target.value})} /><br/><br/>
        <button type="submit">Registrar</button>
      </form>
      <Link to="/" style={{color: '#646cff'}}>Volver al Login</Link>
    </div>
  );
}

function Login() {
  const [loginData, setLoginData] = useState({ Email: '', Password: '' });
  const navigate = useNavigate();
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/auth/login`, loginData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userRole', res.data.role);
      localStorage.setItem('userId', res.data.userId);
      navigate('/dashboard');
    } catch { alert("Credenciales incorrectas"); }
  };
  return (
    <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#242424', color: 'white', minHeight: '100vh' }}>
      <h2>Acceso</h2>
      <form onSubmit={handleLogin}>
        <input type="email" placeholder="Email" required onChange={e => setLoginData({...loginData, Email: e.target.value})} /><br/><br/>
        <input type="password" placeholder="Pass" required onChange={e => setLoginData({...loginData, Password: e.target.value})} /><br/><br/>
        <button type="submit">Entrar</button>
      </form>
      <Link to="/register" style={{color: '#646cff'}}>Crear cuenta</Link>
    </div>
  );
}

function Dashboard() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;
  const myRole = localStorage.getItem('userRole');
  const myId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${API_URL}/users`);
        if (myRole?.toLowerCase() === 'admin') {
          setUsers(res.data);
        } else {
          setUsers(res.data.filter(u => String(u.id) === String(myId)));
        }
      } catch (error) { 
        console.error("Error cargando datos");
        // Si el token expira (60 min), cerramos sesión automáticamente
        if (error.response?.status === 401) {
          localStorage.clear();
          window.location.href = '/';
        }
      }
    };
    fetchUsers();
  }, [myRole, myId]);

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const handleCreate = async () => {
    const n = prompt("Nombre:"), e = prompt("Email:"), p = prompt("Pass:"), r = prompt("Rol:", "user");
    if (n && e && p) {
      try {
        await axios.post(`${API_URL}/auth/register`, { Name: n, Email: e, Password: p, Role: r });
        window.location.reload();
      } catch { alert("Error al crear"); }
    }
  };

  const handleEdit = async (u) => {
    const n = prompt("Nombre:", u.name), e = prompt("Email:", u.email);
    if (n && e) {
      try {
        await axios.put(`${API_URL}/users/${u.id}`, { name: n, email: e, role: u.role });
        window.location.reload();
      } catch { alert("Error al editar"); }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Borrar usuario?")) {
      try {
        await axios.delete(`${API_URL}/users/${id}`);
        setUsers(users.filter(u => u.id !== id));
      } catch { alert("Error al borrar"); }
    }
  };

  return (
    <div style={{ padding: '20px', textAlign: 'center', backgroundColor: '#242424', color: 'white', minHeight: '100vh' }}>
      <h1>Dashboard Administrativo</h1>
      <button onClick={() => { localStorage.clear(); window.location.href='/'; }}>Cerrar Sesión</button>
      {myRole?.toLowerCase() === 'admin' && <button onClick={handleCreate} style={{backgroundColor: 'green', color: 'white', marginLeft: '10px'}}>+ Nuevo Usuario</button>}
      <br/><br/>
      <input placeholder="Buscar por nombre o email..." style={{padding: '10px', width: '50%', borderRadius: '5px'}} onChange={e => {setSearchTerm(e.target.value); setCurrentPage(1);}} />
      <hr/>
      <table border="1" style={{ width: '90%', margin: 'auto', borderCollapse: 'collapse', color: 'white' }}>
        <thead><tr style={{backgroundColor: '#444'}}><th>Nombre</th><th>Email</th><th>Rol</th><th>Acciones</th></tr></thead>
        <tbody>
          {currentUsers.map(u => (
            <tr key={u.id}>
              <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
              <td>
                <button onClick={() => handleEdit(u)}>Editar</button>
                {myRole?.toLowerCase() === 'admin' && <button onClick={() => handleDelete(u.id)} style={{backgroundColor: 'red', marginLeft: '5px'}}>Borrar</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: '20px' }}>
        <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>Anterior</button>
        <span> Página {currentPage} de {totalPages || 1} </span>
        <button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(currentPage + 1)}>Siguiente</button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* RUTA PROTEGIDA: Solo entra si pasa por el componente PrivateRoute */}
        <Route 
          path="/dashboard" 
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } 
        />
      </Routes>
    </Router>
  );
}