
import { test, expect } from '@playwright/test';

const EDITOR_EMAIL = 'editor@satc.edu.br';
const EDITOR_PASSWORD = 'welcomeToStrapi123';

async function getJwt(request) {
  const res = await request.post('/api/auth/local', {
    data: {
      identifier: EDITOR_EMAIL,
      password: EDITOR_PASSWORD,
    },
  });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  return body.jwt;
}

test('CRUD Author collection', async ({ request }) => {
  // Login and get JWT
  const jwt = await getJwt(request);
  const headers = { Authorization: `Bearer ${jwt}` };

  // Create Author
  const authorData = {
    name: 'Playwright Test Author',
    email: 'playwright.author@example.com',
  };
  const createRes = await request.post('/api/authors', {
    data: authorData,
    headers,
  });
  expect(createRes.ok()).toBeTruthy();
  const created = await createRes.json();
  expect(created).toHaveProperty('id');

  // Read Author
  const getRes = await request.get(`/api/authors/${created.id}`, { headers });
  expect(getRes.ok()).toBeTruthy();
  const fetched = await getRes.json();
  expect(fetched.name).toBe(authorData.name);

  // Update Author
  const updatedName = 'Playwright Updated Author';
  const updateRes = await request.put(`/api/authors/${created.id}`, {
    data: { name: updatedName },
    headers,
  });
  expect(updateRes.ok()).toBeTruthy();
  const updated = await updateRes.json();
  expect(updated.name).toBe(updatedName);

  // Delete Author
  const delRes = await request.delete(`/api/authors/${created.id}`, { headers });
  expect(delRes.ok()).toBeTruthy();
});
