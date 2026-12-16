import { test, expect } from "@playwright/test";

const BACKEND_URL = "http://localhost:8788";

test("the server's root address sends people to the pairing page", async ({ request, page }) => {
  const response = await request.get(`${BACKEND_URL}/`, { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  expect(response.headers()["location"]).toBe("/pair");

  await page.goto(`${BACKEND_URL}/`);
  await expect(page).toHaveURL(`${BACKEND_URL}/pair`);
  await expect(page.getByRole("heading", { name: "Pair a client with vxbeamer" })).toBeVisible();
});
