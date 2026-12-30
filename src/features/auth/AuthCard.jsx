import { Container } from '@/components/ui/Container';

export function AuthCard({ title, subtitle, children, footer }) {
  return (
    <section className="py-12 sm:py-20">
      <Container>
        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            {subtitle ? <p className="mt-2 text-sm text-slate-600">{subtitle}</p> : null}
          </div>
          <div className="mt-6">{children}</div>
          {footer ? (
            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
              {footer}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
