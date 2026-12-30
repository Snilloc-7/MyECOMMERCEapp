import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';

export function NotFoundPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-lg text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">404</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Page not found
          </h1>
          <p className="mt-3 text-base text-slate-600">
            The page you are looking for does not exist or may have been moved.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-800"
            >
              Return Home
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
            >
              Browse Shop
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
