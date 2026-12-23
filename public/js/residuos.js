"use strict";

const API = "/api/residuos";
const form = document.getElementById("form-residuo");
const lista = document.getElementById("lista");
const aviso = document.getElementById("aviso");
let editando = null;

function avisar(texto, esError) {
  aviso.textContent = texto;
  aviso.className = esError ? "resumen" : "exito";
  aviso.hidden = false;
}

async function pedir(url, opciones) {
  let respuesta;
  try {
    respuesta = await fetch(url, opciones);
  } catch {
    throw new Error("No se pudo conectar con el servidor.");
  }
  const datos = respuesta.status === 204 ? null : await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error);
  return datos;
}

function crearBoton(texto, nombre, accion) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton";
  boton.textContent = texto;
  boton.setAttribute("aria-label", texto + " " + nombre);
  boton.addEventListener("click", accion);
  return boton;
}

async function listar() {
  try {
    const residuos = await pedir(API);
    lista.replaceChildren();
    residuos.forEach((r) => {
      const fila = lista.insertRow();
      [r.nombre, r.contenedor, r.ejemplos].forEach((valor) => {
        fila.insertCell().textContent = valor;
      });
      fila.insertCell().append(
        crearBoton("Editar", r.nombre, () => editar(r)),
        crearBoton("Eliminar", r.nombre, () => eliminar(r)));
    });
  } catch (error) {
    avisar(error.message, true);
  }
}

function editar(residuo) {
  editando = residuo.id;
  ["nombre", "contenedor", "ejemplos"].forEach((c) => { form.elements[c].value = residuo[c]; });
  form.elements.nombre.focus();
}

async function eliminar(residuo) {
  if (!confirm("¿Eliminar " + residuo.nombre + "?")) return;
  try {
    await pedir(API + "/" + residuo.id, { method: "DELETE" });
    avisar("Residuo eliminado.");
    await listar();
  } catch (error) {
    avisar(error.message, true);
  }
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const datos = Object.fromEntries(new FormData(form));
  try {
    await pedir(editando ? API + "/" + editando : API, {
      method: editando ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    avisar(editando ? "Residuo actualizado." : "Residuo registrado.");
    editando = null;
    form.reset();
    await listar();
  } catch (error) {
    avisar(error.message, true);
  }
});

form.addEventListener("reset", () => { editando = null; });

listar();
