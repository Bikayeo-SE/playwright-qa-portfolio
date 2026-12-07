import { test, expect, APIRequestContext } from '@playwright/test';

type Booking = {
  firstname: string; lastname: string; totalprice: number; depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string }; additionalneeds?: string;
};

const newBooking = (over: Partial<Booking> = {}): Booking => ({
  firstname: `Port${Date.now() % 100000}`,
  lastname: 'Folio',
  totalprice: 245,
  depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-14' },
  additionalneeds: 'Breakfast',
  ...over,
});

async function create(request: APIRequestContext, body: Booking) {
  const res = await request.post('/booking', { data: body });
  expect(res.status()).toBe(200);
  return (await res.json()) as { bookingid: number; booking: Booking };
}

test.describe('Booking API', () => {
  test('health check answers 201', async ({ request }) => {
    expect((await request.get('/ping')).status()).toBe(201);
  });

  test('create returns an id and echoes the booking', async ({ request }) => {
    const body = newBooking();
    const { bookingid, booking } = await create(request, body);
    expect(bookingid).toBeGreaterThan(0);
    expect(booking).toEqual(body);
  });

  test('created booking can be read back by id', async ({ request }) => {
    const body = newBooking();
    const { bookingid } = await create(request, body);
    const res = await request.get(`/booking/${bookingid}`);
    expect(res.ok()).toBeTruthy();
    expect(await res.json()).toEqual(body);
  });

  test('filter by name finds the created booking', async ({ request }) => {
    const body = newBooking({ firstname: `Filter${Date.now() % 100000}` });
    const { bookingid } = await create(request, body);
    const res = await request.get('/booking', { params: { firstname: body.firstname, lastname: body.lastname } });
    const ids = ((await res.json()) as { bookingid: number }[]).map((b) => b.bookingid);
    expect(ids).toContain(bookingid);
  });

  test('unknown id returns 404', async ({ request }) => {
    expect((await request.get('/booking/999999999')).status()).toBe(404);
  });

  test('update without a token is rejected (403) and data is unchanged', async ({ request }) => {
    const body = newBooking();
    const { bookingid } = await create(request, body);
    const res = await request.put(`/booking/${bookingid}`, { data: { ...body, totalprice: 1 } });
    expect(res.status()).toBe(403);
    expect(((await (await request.get(`/booking/${bookingid}`)).json()) as Booking).totalprice).toBe(245);
  });

  test('delete without a token is rejected (403)', async ({ request }) => {
    const { bookingid } = await create(request, newBooking());
    expect((await request.delete(`/booking/${bookingid}`)).status()).toBe(403);
  });

  // Known defect on the demo API: a malformed body crashes the server (500) instead of a 400.
  // Kept as an expected failure so the report documents the bug without breaking the build.
  test('missing required fields should return 400', async ({ request }) => {
    test.fail(true, 'Demo API answers 500 Internal Server Error for invalid input');
    const res = await request.post('/booking', { data: { firstname: 'OnlyName' } });
    expect(res.status()).toBe(400);
  });
});
