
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

test('CRUD Article collection', async ({ request }) => {
  // Login and get JWT
  const jwt = await getJwt(request);
  const headers = { Authorization: `Bearer ${jwt}` };

  // Create Article
  const articleData = {
    title: 'Playwright Test Article',
    description: 'Test description',
    slug: 'playwright-test-article',
  };
  const createRes = await request.post('/api/articles', {
    data: articleData,
    headers,
  });
  expect(createRes.ok()).toBeTruthy();
  const created = await createRes.json();
  expect(created).toHaveProperty('id');

  // Read Article
  const getRes = await request.get(`/api/articles/${created.id}`, { headers });
  expect(getRes.ok()).toBeTruthy();
  const fetched = await getRes.json();
  expect(fetched.title).toBe(articleData.title);

  // Update Article
  const updatedTitle = 'Playwright Updated Article';
  const updateRes = await request.put(`/api/articles/${created.id}`, {
    data: { title: updatedTitle },
    headers,
  });
  expect(updateRes.ok()).toBeTruthy();
  const updated = await updateRes.json();
  expect(updated.title).toBe(updatedTitle);

  // Delete Article
  const delRes = await request.delete(`/api/articles/${created.id}`, { headers });
  expect(delRes.ok()).toBeTruthy();
});
