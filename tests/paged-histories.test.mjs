// Backend #107: work order events, attachments and plan work orders became pages. The API functions still give every
// row, from a paginating backend and from an older one that answers the whole array.
import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError, configureClient } from '../src/api/client.ts'
import { maintenancePlansApi, workOrderEvidenceApi, workOrdersApi } from '../src/api/resources.ts'

const CALLS = [
  ['/work-orders/w1/events', signal => workOrdersApi.events('w1', signal)],
  ['/work-orders/w1/attachments', signal => workOrderEvidenceApi.listAttachments('w1', signal)],
  ['/maintenance-plans/p1/work-orders', signal => maintenancePlansApi.workOrders('p1', signal)],
]
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const success = data => json(200, { success: true, message: 'ok', data, timestamp: '2026-12-12T00:00:00Z' })

/** `answer(url)` plays the backend; returns the requested URLs. */
function backend(answer) {
  const urls = []
  configureClient({
    baseUrl: '', getToken: () => 'token', onUnauthorized: () => {},
    fetcher: async url => { const parsed = new URL(String(url), 'http://web.test'); urls.push(parsed); return answer(parsed) },
  })
  return urls
}
const rows = count => Array.from({ length: count }, (_, n) => ({ id: `r${n}` }))

for (const [path, call] of CALLS) {
  test(`${path}: every page is read, in order`, async () => {
    const all = rows(230)
    const urls = backend(url => {
      const page = Number(url.searchParams.get('page')), size = Number(url.searchParams.get('size'))
      return success({ content: all.slice(page * size, (page + 1) * size), page, size, totalElements: all.length, totalPages: Math.ceil(all.length / size) })
    })
    assert.deepEqual(await call(), all)
    assert.deepEqual(urls.map(url => [url.pathname, url.search]), [0, 1, 2].map(page => [`/api/v1${path}`, `?page=${page}&size=100`]))
  })

  test(`${path}: an empty page and the array of an older backend`, async () => {
    let urls = backend(() => success({ content: [], page: 0, size: 100, totalElements: 0, totalPages: 0 }))
    assert.deepEqual(await call(), [])
    assert.equal(urls.length, 1)
    urls = backend(() => success(rows(3)))
    assert.deepEqual(await call(), rows(3))
    assert.equal(urls.length, 1)
  })

  test(`${path}: a failing page is an error, never a shorter list`, async () => {
    backend(url => url.searchParams.get('page') === '0'
      ? success({ content: rows(100), page: 0, size: 100, totalElements: 150, totalPages: 2 })
      : json(500, { status: 500, error: 'Internal Server Error', message: 'x', path, fieldErrors: {}, timestamp: '2026-12-12T00:00:00Z' }))
    await assert.rejects(call(), error => error instanceof ApiError && error.status === 500)
  })
}
