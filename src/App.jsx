
import { useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "";
const LOGIN_ENDPOINT = import.meta.env.VITE_LOGIN_ENDPOINT || "/auth/login";
const PRODUCTS_ENDPOINT = import.meta.env.VITE_PRODUCTS_ENDPOINT || "/productos";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(
    () => sessionStorage.getItem("token") || ""
  );

  const [productos, setProductos] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  async function iniciarSesion(e) {
    e.preventDefault();

    if (!API_URL) {
      setMensaje("Falta configurar la dirección de la API.");
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const respuesta = await fetch(`${API_URL}${LOGIN_ENDPOINT}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.message || "No se pudo iniciar sesión.");
      }

      const nuevoToken =
        datos.token ||
        datos.accessToken ||
        datos.access_token ||
        datos.data?.token;

      if (!nuevoToken) {
        throw new Error("La respuesta de la API no contiene un token.");
      }

      sessionStorage.setItem("token", nuevoToken);
      setToken(nuevoToken);

      setMensaje("¡Inicio de sesión exitoso!");
      await cargarProductos(nuevoToken);
    } catch (error) {
      setMensaje(error.message || "Error al conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  }

  async function cargarProductos(tokenActual = token) {
    if (!API_URL || !tokenActual) return;

    setCargando(true);
    setMensaje("");

    try {
      const respuesta = await fetch(
        `${API_URL}${PRODUCTS_ENDPOINT}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${tokenActual}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los productos.");
      }

      const datos = await respuesta.json();

      const lista = Array.isArray(datos)
        ? datos
        : datos.productos ||
          datos.products ||
          datos.data?.productos ||
          datos.data?.products ||
          datos.data ||
          [];

      if (!Array.isArray(lista)) {
        throw new Error("La respuesta de productos no tiene un formato válido.");
      }

      setProductos(lista);
      setMensaje(`Se cargaron ${lista.length} productos.`);
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setCargando(false);
    }
  }

  function cerrarSesion() {
    sessionStorage.removeItem("token");
    setToken("");
    setProductos([]);
    setEmail("");
    setPassword("");
    setMensaje("Sesión cerrada correctamente.");
  }

  return (
    <main className="contenedor">
      <header className="encabezado">
        <h1>Mini ERP</h1>
        <p>Sistema de gestión de productos</p>
      </header>

      {!token ? (
        <section className="tarjeta login">
          <h2>Iniciar sesión</h2>
          <p>Ingresa tus credenciales para acceder al sistema.</p>

          <form onSubmit={iniciarSesion}>
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              placeholder="ejemplo@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"npm run dev
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={cargando}>
              {cargando ? "Ingresando..." : "Ingresar"}
            </button>
          </form>
        </section>
      ) : (
        <section className="tarjeta">
          <div className="barra">
            <div>
              <h2>Productos</h2>
              <p>Bienvenido al sistema Mini ERP.</p>
            </div>

            <button className="boton-secundario" onClick={cerrarSesion}>
              Cerrar sesión
            </button>
          </div>

          <button
            className="boton-recargar"
            onClick={() => cargarProductos()}
            disabled={cargando}
          >
            {cargando ? "Cargando..." : "Actualizar productos"}
          </button>

          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Stock</th>
                </tr>
              </thead>

              <tbody>
                {productos.length > 0 ? (
                  productos.map((producto, indice) => (
                    <tr key={producto.id || indice}>
                      <td>{producto.id ?? "-"}</td>
                      <td>{producto.codigo ?? producto.cod_producto ?? "-"}</td>
                      <td>
                        {producto.nombre ??
                          producto.nombre_producto ??
                          producto.name ??
                          "-"}
                      </td>
                      <td>
                        {producto.precio ?? producto.precio_venta ?? "-"}
                      </td>
                      <td>{producto.stock ?? producto.cantidad ?? "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="sin-datos">
                      No hay productos para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {mensaje && <div className="mensaje">{mensaje}</div>}

      <footer>
        <p>Mini ERP - Aplicación de consulta de productos</p>
      </footer>
    </main>
  );
}

export default App;
