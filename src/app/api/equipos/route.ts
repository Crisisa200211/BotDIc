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

    const response = await fetch(`${backendUrl}/equipos`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: 'No se pudieron obtener los equipos.' },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Error al consultar el servicio de equipos.' },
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

    const incomingFormData = await request.formData();
    const formData = new FormData();

    const nombre = incomingFormData.get('nombre');
    const logo = incomingFormData.get('logo');

    if (typeof nombre === 'string') {
      formData.append('nombre', nombre);
    }

    if (logo instanceof File) {
      formData.append('logo', logo, logo.name);
    }

    const response = await fetch(`${backendUrl}/equipos`, {
      method: 'POST',
      body: formData,
      cache: 'no-store',
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        data ?? { message: 'No se pudo crear el equipo.' },
        { status: response.status },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Error al crear el equipo.' },
      { status: 500 },
    );
  }
}
