import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { crearApp } from '../src/app.js';
import { ContactError, guardarContacto } from '../src/contact.js';

const VALIDO = {
  nombre: 'Ana Pérez',
  correo: 'ana@example.com',
  telefono: '0991234567',
  mensaje: 'Hola, este es un mensaje de prueba',
};

let servidor;
let base;

before(async () => {
  servidor = crearApp().listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://localhost:${servidor.address().port}/api`;
});

after(() => servidor.close());

const post = (ruta, body, token) =>
  fetch(base + ruta, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });

test('guardarContacto limpia los espacios y asigna un id', () => {
  const contacto = guardarContacto({ ...VALIDO, nombre: '  Ana Pérez  ' });
  assert.equal(contacto.nombre, 'Ana Pérez');
  assert.ok(contacto.id > 0);
});

test('guardarContacto rechaza cada campo inválido', () => {
  const invalidos = { nombre: 'A', correo: 'ana@', telefono: '123', mensaje: 'corto' };
  for (const [campo, valor] of Object.entries(invalidos)) {
    assert.throws(() => guardarContacto({ ...VALIDO, [campo]: valor }), ContactError);
  }
  assert.throws(() => guardarContacto(undefined), ContactError);
});

test('POST /contact exige token, valida y guarda', async () => {
  assert.equal((await post('/contact', VALIDO)).status, 401);

  const { token } = await (await post('/login', { username: 'admin', password: '1234' })).json();
  assert.equal((await post('/contact', { ...VALIDO, correo: 'x' }, token)).status, 400);

  const res = await post('/contact', VALIDO, token);
  assert.equal(res.status, 201);
  assert.equal((await res.json()).contacto.correo, VALIDO.correo);
});
