import { NextResponse } from 'next/server';

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const backendUrl = process.env.BACKEND_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { message: 'BACKEND_URL no está configurada.' },
        { status: 500 },
      );
    }

    const { id } = await context.params;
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

    const response = await fetch(`${backendUrl}/equipos/${id}`, {
      method: 'PATCH',
      body: formData,
      cache: 'no-store',
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        data ?? { message: 'No se pudo actualizar el equipo.' },
        { status: response.status },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Error al actualizar el equipo.' },
      { status: 500 },
    );
  }
}
