const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Datos que esan en memoria se reinician al apagar el servidor
let residuos = [
  { id: 1, nombre: 'Papel', contenedor: 'Azul', ejemplos: 'Cuadernos, cartón, periódicos' },
  { id: 2, nombre: 'Plástico', contenedor: 'Amarillo', ejemplos: 'Botellas, envases, bolsas limpias' },
  { id: 3, nombre: 'Orgánico', contenedor: 'Café', ejemplos: 'Restos de comida, cáscaras' }
];
let siguienteId = 4;

function validar(datos = {}) {
  const faltan = ['nombre', 'contenedor', 'ejemplos'].filter(
    (c) => typeof datos[c] !== 'string' || !datos[c].trim());
  return faltan.length ? 'Faltan datos obligatorios: ' + faltan.join(', ') : null;
}

function limpiar({ nombre, contenedor, ejemplos }) {
  return { nombre: nombre.trim(), contenedor: contenedor.trim(), ejemplos: ejemplos.trim() };
}

const noExiste = (res) => res.status(404).json({ error: 'El residuo no existe' });

app.get('/api/residuos', (req, res) => res.json(residuos));

app.get('/api/residuos/:id', (req, res) => {
  const residuo = residuos.find((r) => r.id === Number(req.params.id));
  if (!residuo) return noExiste(res);
  res.json(residuo);
});

app.post('/api/residuos', (req, res) => {
  const error = validar(req.body);
  if (error) return res.status(400).json({ error });
  const nuevo = { id: siguienteId++, ...limpiar(req.body) };
  residuos.push(nuevo);
  res.status(201).json(nuevo);
});

app.put('/api/residuos/:id', (req, res) => {
  const residuo = residuos.find((r) => r.id === Number(req.params.id));
  if (!residuo) return noExiste(res);
  const error = validar(req.body);
  if (error) return res.status(400).json({ error });
  Object.assign(residuo, limpiar(req.body));
  res.json(residuo);
});

app.delete('/api/residuos/:id', (req, res) => {
  const posicion = residuos.findIndex((r) => r.id === Number(req.params.id));
  if (posicion === -1) return noExiste(res);
  residuos.splice(posicion, 1);
  res.status(204).end();
});

app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
