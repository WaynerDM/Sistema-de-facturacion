const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ruta de prueba
app.get("/", (req, res) => {
  res.send("Backend funcionando 🚀");
});

// ruta para recibir ventas
app.post("/ventas", (req, res) => {
  const venta = req.body;

  console.log("Venta recibida:", venta);

  res.json({
    mensaje: "Venta guardada correctamente",
  });
});

app.listen(3001, () => {
  console.log("Servidor en http://localhost:3001");
});