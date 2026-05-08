import { useState } from "react";
import "./App.css";

const productosMock = [
  { id: 1, nombre: "Carne molida", precio: 3000 },
  { id: 2, nombre: "Costilla", precio: 2500 },
  { id: 3, nombre: "Pollo", precio: 2000 },
];

export default function App() {
  const [carrito, setCarrito] = useState([]);
  const [pago, setPago] = useState("");
  const [metodoPago, setMetodoPago] = useState("efectivo");
  const [ventas, setVentas] = useState([]);
  const [facturaActual, setFacturaActual] = useState(null);

  const agregarProducto = (producto) => {
    const existe = carrito.find((p) => p.id === producto.id);

    if (existe) {
      setCarrito(
        carrito.map((p) =>
          p.id === producto.id
            ? { ...p, cantidad: p.cantidad + 1 }
            : p
        )
      );
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const total = carrito.reduce(
    (acc, p) => acc + p.precio * p.cantidad,
    0
  );

  const vuelto =
    metodoPago === "efectivo"
      ? Math.max((Number(pago) || 0) - total, 0)
      : 0;

  const cobrar = async () => {
    if (carrito.length === 0) {
      alert("No hay productos");
      return;
    }

    if (metodoPago === "efectivo" && (Number(pago) || 0) < total) {
      alert("Pago insuficiente");
      return;
    }

    const nuevaVenta = {
      id: Date.now(),
      fecha: new Date().toLocaleString(),
      productos: carrito,
      total,
      metodoPago,
      pago: Number(pago) || 0,
      vuelto,
    };

    try {
      // 🔥 ENVÍA AL BACKEND
      const res = await fetch("http://localhost:3001/ventas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevaVenta),
      });

      const data = await res.json();
      console.log(data);

      alert("Venta guardada en backend 🚀");

      // guardar en frontend también
      setVentas([...ventas, nuevaVenta]);
      setFacturaActual(nuevaVenta);

      // limpiar
      setCarrito([]);
      setPago("");
    } catch (error) {
      console.error(error);
      alert("Error conectando con el backend ❌");
    }
  };

  const totalCaja = ventas.reduce((acc, v) => acc + v.total, 0);

  return (
    <div className="container">
      <h1>POS Carnicería</h1>

      <div className="grid">
        {/* PRODUCTOS */}
        <div className="productos">
          <h2>Productos</h2>
          {productosMock.map((p) => (
            <button key={p.id} onClick={() => agregarProducto(p)}>
              {p.nombre} - ₡{p.precio}
            </button>
          ))}
        </div>

        {/* CARRITO */}
        <div className="carrito">
          <h2>Carrito</h2>

          {carrito.length === 0 && <p>No hay productos</p>}

          {carrito.map((p) => (
            <div key={p.id}>
              {p.nombre} x{p.cantidad} = ₡{p.precio * p.cantidad}
            </div>
          ))}

          <h2>Total: ₡{total}</h2>

          {/* MÉTODOS */}
          <div className="metodos">
            <button onClick={() => setMetodoPago("efectivo")}>
              💵 Efectivo
            </button>
            <button onClick={() => setMetodoPago("tarjeta")}>
              💳 Tarjeta
            </button>
          </div>

          {/* EFECTIVO */}
          {metodoPago === "efectivo" && (
            <>
              <input
                type="number"
                placeholder="Monto recibido"
                value={pago}
                onChange={(e) => setPago(e.target.value)}
              />
              <h2 className="vuelto">Vuelto: ₡{vuelto}</h2>
            </>
          )}

          {/* TARJETA */}
          {metodoPago === "tarjeta" && (
            <h3>Pago con tarjeta seleccionado</h3>
          )}

          <button className="cobrar" onClick={cobrar}>
            COBRAR
          </button>
        </div>
      </div>

      {/* FACTURA */}
      {facturaActual && (
        <div className="factura">
          <h2>Factura</h2>
          <p>{facturaActual.fecha}</p>

          {facturaActual.productos.map((p, i) => (
            <div key={i}>
              {p.nombre} x{p.cantidad} = ₡{p.precio * p.cantidad}
            </div>
          ))}

          <h3>Total: ₡{facturaActual.total}</h3>
          <p>Método: {facturaActual.metodoPago}</p>

          {facturaActual.metodoPago === "efectivo" && (
            <>
              <p>Pago: ₡{facturaActual.pago}</p>
              <p>Vuelto: ₡{facturaActual.vuelto}</p>
            </>
          )}
        </div>
      )}

      {/* HISTORIAL */}
      <div className="historial">
        <h2>Ventas realizadas</h2>

        {ventas.map((v) => (
          <div key={v.id} className="venta">
            <p>{v.fecha}</p>
            <p>Total: ₡{v.total}</p>
            <p>{v.metodoPago}</p>
          </div>
        ))}

        <h2>Total en caja: ₡{totalCaja}</h2>
      </div>
    </div>
  );
}