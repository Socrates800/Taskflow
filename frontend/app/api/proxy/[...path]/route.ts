const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'https://soco.xo.je';

export async function GET(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path, undefined);
}

export async function POST(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  const body = await request.text();
  return proxyRequest(request, params.path, body || undefined);
}

export async function PUT(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  const body = await request.text();
  return proxyRequest(request, params.path, body || undefined);
}

export async function PATCH(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  const body = await request.text();
  return proxyRequest(request, params.path, body || undefined);
}

export async function DELETE(
  request: Request,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path, undefined);
}

async function proxyRequest(
  request: Request,
  pathSegments: string[],
  body?: string
) {
  const path = pathSegments.join('/');
  const url = `${BACKEND_URL.replace(/\/$/, '')}/api/${path}`;
  const method = request.method;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  const auth = request.headers.get('Authorization');
  if (auth) headers['Authorization'] = auth;

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: method !== 'GET' && method !== 'HEAD' ? body : undefined,
    });
    const text = await response.text();
    let data: unknown;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: response.ok ? 'OK' : 'Request failed.' };
    }
    return Response.json(data, { status: response.status });
  } catch (err) {
    console.error('[api/proxy]', err);
    return Response.json(
      { message: 'Unable to reach the server.' },
      { status: 502 }
    );
  }
}
