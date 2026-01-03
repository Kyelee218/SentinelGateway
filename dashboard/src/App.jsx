import { useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [product, setProduct] = useState(null) // Aquí guardaremos los datos del iPhone
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    
    try {
      // PASO 1: Obtener la Visa (Cookie) del Auth Service (Puerto 4000)
      const loginResponse = await axios.post('http://localhost:4000/login', 
        { username, password },
        { withCredentials: true } 
      )

      if (loginResponse.data.message === "Login exitoso") {
        fetchProtectedData()
      }

    } catch (err) {
      console.error(err)
      setError('❌ ACCESO DENEGADO: Credenciales inválidas')
    }
  }

  const fetchProtectedData = async () => {
    try {
      // PASO 2: Usar la Visa para pedir datos al Proxy (Puerto 8081)
      // Nota: No redirigimos al usuario. React va a buscar los datos por detrás.
      const dataResponse = await axios.get('http://localhost:8081/products/1', {
        withCredentials: true // Importante: Envía la cookie automáticamente
      })
      
      setProduct(dataResponse.data) // Guardamos el JSON en memoria para mostrarlo bonito

    } catch (err) {
      setError('⛔ ERROR DE SEGURIDAD: El Proxy rechazó tu conexión')
    }
  }

  // Si ya tenemos el producto, mostramos la "Vista Secreta"
  if (product) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={{color: '#0f0', borderBottom: '1px solid #333', paddingBottom: '10px'}}>
            📂 TOP SECRET FILE #001
          </h1>
          
          <div style={{display: 'flex', gap: '20px', marginTop: '20px', alignItems: 'center'}}>
            <img 
              src={product.thumbnail} 
              alt="Evidence" 
              style={{width: '150px', borderRadius: '10px', border: '2px solid #333'}} 
            />
            <div style={{textAlign: 'left'}}>
              <h2 style={{margin: 0, color: 'white'}}>{product.title}</h2>
              <p style={{color: '#888'}}>{product.description}</p>
              <p style={{fontSize: '24px', fontWeight: 'bold', color: '#0f0'}}>
                Precio Mercado Negro: ${product.price}
              </p>
              <div style={{marginTop: '10px'}}>
                <span style={styles.badge}>STOCK: {product.stock}</span>
                <span style={styles.badge}>RATING: {product.rating}</span>
              </div>
            </div>
          </div>

          <button onClick={() => setProduct(null)} style={styles.logoutBtn}>
            CERRAR ARCHIVO (LOGOUT)
          </button>
        </div>
      </div>
    )
  }

  // Si no, mostramos el Login
  return (
    <div style={styles.container}>
      <h1 style={{ borderBottom: '2px solid #0f0', paddingBottom: '10px' }}>🛡️ SENTINEL GATEWAY</h1>
      
      <div style={styles.loginBox}>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            type="text" placeholder="Identity (admin)" 
            value={username} onChange={e => setUsername(e.target.value)}
            style={styles.input} 
          />
          <input 
            type="password" placeholder="Key (password123)" 
            value={password} onChange={e => setPassword(e.target.value)}
            style={styles.input} 
          />
          <button type="submit" style={styles.button}>
            AUTHENTICATE
          </button>
        </form>
        {error && <p style={{ color: 'red', marginTop: '15px', fontWeight: 'bold' }}>{error}</p>}
      </div>
      <p style={{ marginTop: '20px', color: '#555' }}>Secure Channel v2.0</p>
    </div>
  )
}

// Estilos rápidos en objeto para no ensuciar el CSS
const styles = {
  container: {
    backgroundColor: '#000', color: '#0f0', height: '100vh', 
    display: 'flex', flexDirection: 'column', alignItems: 'center', 
    justifyContent: 'center', fontFamily: 'monospace'
  },
  card: {
    border: '1px solid #0f0', padding: '40px', borderRadius: '5px', 
    backgroundColor: '#111', maxWidth: '600px', boxShadow: '0 0 20px rgba(0, 255, 0, 0.2)'
  },
  loginBox: {
    border: '1px solid #333', padding: '40px', borderRadius: '10px', 
    backgroundColor: '#050505', width: '300px'
  },
  input: {
    padding: '12px', backgroundColor: '#111', border: '1px solid #333', 
    color: 'white', outline: 'none', borderRadius: '4px'
  },
  button: {
    padding: '12px', backgroundColor: '#0f0', border: 'none', 
    cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', borderRadius: '4px'
  },
  logoutBtn: {
    marginTop: '30px', padding: '10px 20px', backgroundColor: 'transparent', 
    border: '1px solid red', color: 'red', cursor: 'pointer', width: '100%'
  },
  badge: {
    display: 'inline-block', padding: '5px 10px', backgroundColor: '#333', 
    color: 'white', borderRadius: '4px', fontSize: '12px', marginRight: '10px'
  }
}

export default App