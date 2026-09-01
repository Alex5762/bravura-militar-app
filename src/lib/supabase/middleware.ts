import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSafeRedirectUrl } from '@/lib/utils';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value: '',
            ...options,
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthRoute =
    request.nextUrl.pathname.startsWith('/login') ||
    request.nextUrl.pathname.startsWith('/cadastro') ||
    request.nextUrl.pathname.startsWith('/recuperar-senha');

  const isProtectedRoute =
    request.nextUrl.pathname.startsWith('/dashboard') ||
    request.nextUrl.pathname.startsWith('/cursos') ||
    request.nextUrl.pathname.startsWith('/provas') ||
    request.nextUrl.pathname.startsWith('/ia') ||
    request.nextUrl.pathname.startsWith('/redacao') ||
    request.nextUrl.pathname.startsWith('/taf') ||
    request.nextUrl.pathname.startsWith('/desempenho') ||
    request.nextUrl.pathname.startsWith('/perfil');

  // Redireciona usuário não logado tentando acessar rotas protegidas
  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirectTo', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // Redireciona usuário logado tentando acessar páginas públicas de auth
  if (user && isAuthRoute) {
    const rawRedirect = request.nextUrl.searchParams.get('redirectTo');
    const safeRedirect = getSafeRedirectUrl(rawRedirect, '/dashboard');
    const url = request.nextUrl.clone();
    url.pathname = safeRedirect;
    url.search = '';
    return NextResponse.redirect(url);
  }

  return response;
}
