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

    const response = await fetch(`${backendUrl}/partidos`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: 'No se pudieron obtener los partidos.' },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Error al consultar el servicio de partidos.' },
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

    const response = await fetch(`${backendUrl}/partidos`, {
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
        data ?? { message: 'No se pudo programar el partido.' },
        { status: response.status },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Error al programar el partido.' },
      { status: 500 },
    );
  }
}
