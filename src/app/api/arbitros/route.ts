import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const backendUrl = process.env.BACKEND_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { message: 'BACKEND_URL no está configurada.' },
        { status: 500 },
      );
    }

    const response = await fetch(`${backendUrl}/arbitros`, {
      cache: 'no-store',
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        data ?? { message: 'No se pudieron obtener los árbitros.' },
        { status: response.status },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Error al consultar el servicio de árbitros.' },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const backendUrl = process.env.BACKEND_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { message: 'BACKEND_URL no está configurada.' },
        { status: 500 },
      );
    }

    const body = await request.json();

    const response = await fetch(`${backendUrl}/arbitros`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        data ?? { message: 'No se pudo registrar el árbitro.' },
        { status: response.status },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Error al registrar el árbitro.' },
      { status: 500 },
    );
  }
}
