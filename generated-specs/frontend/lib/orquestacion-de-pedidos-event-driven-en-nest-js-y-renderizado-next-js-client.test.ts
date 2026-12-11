import { describe, expect, it, vi } from 'vitest';
import { ApiError, COMMANDS, COMMAND_FIELDS, FIELDS, createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient, newTraceparent } from './orquestacion-de-pedidos-event-driven-en-nest-js-y-renderizado-next-js-client';

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
}

describe('OrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJs API client', () => {
  it('exposes one method per domain command', () => {
    expect(COMMANDS).toEqual(['process_orquestacion_de_pedidos_event_driven_en_nest_js_y_renderizado_next_js']);
  });

  it('posts the command with the bearer token and idempotency key', async () => {
    const fetch = fakeFetch(202, { status: 'created', eventType: 'ProcessOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsCompleted', aggregateId: 'agg-1', version: 1 });
    const client = createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient({ baseUrl: 'https://api.test/', token: 'jwt-1', fetch });

    const result = await client.processOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJs('agg-1', { amount: 100 }, { idempotencyKey: 'key-1' });

    expect(result).toEqual({ type: 'ProcessOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsCompleted', aggregateId: 'agg-1', version: 1, status: 'created' });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://api.test/api/v1/orquestacion-de-pedidos-event-driven-en-nest-js-y-renderizado-next-js/agg-1/process_orquestacion_de_pedidos_event_driven_en_nest_js_y_renderizado_next_js');
    expect(init?.method).toBe('POST');
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer jwt-1');
    expect((init?.headers as Record<string, string>)['X-Tenant-Id']).toBeUndefined();
    expect((init?.headers as Record<string, string>)['Idempotency-Key']).toBe('key-1');
    expect(JSON.parse(String(init?.body))).toEqual({ amount: 100 });
  });

  it('sends a W3C traceparent that starts a new trace per request', async () => {
    const fetch = fakeFetch(201, { type: 'ProcessOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsCompleted', aggregateId: 'agg-1', version: 1 });
    const client = createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient({ fetch });

    await client.execute('agg-1', 'process_orquestacion_de_pedidos_event_driven_en_nest_js_y_renderizado_next_js');
    await client.execute('agg-1', 'process_orquestacion_de_pedidos_event_driven_en_nest_js_y_renderizado_next_js');

    const sent = fetch.mock.calls.map(([, init]) => (init?.headers as Record<string, string>).traceparent);
    for (const traceparent of sent) expect(traceparent).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
    expect(sent[0]).not.toBe(sent[1]);
    expect(newTraceparent()).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
  });

  it('propagates the caller trace context or none when disabled', async () => {
    const traced = fakeFetch(201, {});
    const parent = '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01';
    await createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient({ fetch: traced, traceparent: () => parent }).execute('agg-1', 'process_orquestacion_de_pedidos_event_driven_en_nest_js_y_renderizado_next_js');
    expect((traced.mock.calls[0][1]?.headers as Record<string, string>).traceparent).toBe(parent);

    const untraced = fakeFetch(201, {});
    await createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient({ fetch: untraced, traceparent: false }).execute('agg-1', 'process_orquestacion_de_pedidos_event_driven_en_nest_js_y_renderizado_next_js');
    expect((untraced.mock.calls[0][1]?.headers as Record<string, string>).traceparent).toBeUndefined();
  });

  it('raises ApiError with the server detail on failure', async () => {
    const client = createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient({ fetch: fakeFetch(422, { detail: 'Command id is required' }) });
    await expect(client.execute('agg-1', 'process_orquestacion_de_pedidos_event_driven_en_nest_js_y_renderizado_next_js')).rejects.toEqual(new ApiError(422, 'Command id is required'));
  });

  it('lists with filters and paging, and gets one by id', async () => {
    const fetch = fakeFetch(200, { items: [{ id: 'agg-1', state: 'PENDING', version: 1 }], page: 2, size: 5, total: 6 });
    const client = createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient({ baseUrl: 'https://api.test', token: 'jwt-1', fetch });

    const page = await client.list({ owner_id: '7' }, 2, 5);

    expect(page.total).toBe(6);
    const [url, init] = fetch.mock.calls[0];
    expect(String(url)).toBe('https://api.test/api/v1/orquestacion-de-pedidos-event-driven-en-nest-js-y-renderizado-next-js?owner_id=7&page=2&size=5');
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer jwt-1');

    const one = fakeFetch(200, { id: 'agg-1', state: 'PENDING', version: 1 });
    expect(await createOrquestacionDePedidosEventDrivenEnNestJsYRenderizadoNextJsClient({ fetch: one }).get('agg-1')).toMatchObject({ id: 'agg-1' });
    expect(String(one.mock.calls[0][0])).toBe('/api/v1/orquestacion-de-pedidos-event-driven-en-nest-js-y-renderizado-next-js/agg-1');
  });

  it('describes the fields of each command', () => {
    for (const command of COMMANDS) expect(Array.isArray(COMMAND_FIELDS[command])).toBe(true);
    expect(Array.isArray(FIELDS)).toBe(true);
  });
});
