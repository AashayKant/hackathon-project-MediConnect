import { createServerClient } from '@supabase/ssr';
import { dashboardPathForRole } from '@/lib/routes';
import { NextResponse, type NextRequest } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const url = request.nextUrl.clone();

  if (!supabaseUrl || !supabaseAnonKey) {
    if (url.pathname.startsWith('/dashboard')) {
      url.pathname = '/auth/login';
      return NextResponse.redirect(url);
    }

    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect /dashboard routes
  if (url.pathname.startsWith('/dashboard')) {
    if (!user) {
      url.pathname = '/auth/login';
      return NextResponse.redirect(url);
    }

    const role = user.user_metadata?.role;

    // If logged in but no role selected, redirect to role selection
    if (!role && url.pathname !== '/auth/register-role') {
      url.pathname = '/auth/register-role';
      return NextResponse.redirect(url);
    }

    // Direct /dashboard root to the respective sub-dashboard
    if (url.pathname === '/dashboard') {
      url.pathname = dashboardPathForRole(role);
      return NextResponse.redirect(url);
    }

    // Role-based path checks
    if (url.pathname.startsWith('/dashboard/patient') && role !== 'PATIENT') {
      url.pathname = dashboardPathForRole(role);
      return NextResponse.redirect(url);
    }

    if (url.pathname.startsWith('/dashboard/doctor') && role !== 'DOCTOR') {
      url.pathname = dashboardPathForRole(role);
      return NextResponse.redirect(url);
    }

    if (url.pathname.startsWith('/dashboard/admin') && role !== 'HOSPITAL_ADMIN') {
      url.pathname = dashboardPathForRole(role);
      return NextResponse.redirect(url);
    }
  }

  // Redirect logged-in users away from auth pages
  if (url.pathname.startsWith('/auth') && user && url.pathname !== '/auth/register-role') {
    const role = user.user_metadata?.role;
    if (role) {
      url.pathname = dashboardPathForRole(role);
    } else {
      url.pathname = '/auth/register-role';
    }
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/auth/:path*',
  ],
};
