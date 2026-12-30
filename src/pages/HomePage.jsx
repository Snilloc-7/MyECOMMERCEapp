import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { STORE_CONFIG } from '@/lib/config';
import { formatMoney } from '@/lib/formatters';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Secure Paystack Checkout',
    description: 'Card and Mobile Money payments verified server-side via webhooks.',
  },
  {
    icon: Wallet,
    title: `Transparent ${STORE_CONFIG.currency} Pricing`,
    description: `Clear prices in Ghana Cedis (e.g., ${formatMoney(14500)}) with zero rounding surprises.`,
  },
  {
    icon: Truck,
    title: 'Reliable Delivery',
    description: 'Fast, tracked order fulfillment straight to your doorstep.',
  },
  {
    icon: PackageCheck,
    title: 'Live Order Tracking',
    description: 'Follow every order from payment confirmation through delivery.',
  },
];

const UPCOMING_CATEGORIES = [
  { name: 'Featured Arrivals', note: 'Catalog connects in Phase 4' },
  { name: 'Everyday Essentials', note: 'Managed via Admin in Phase 3' },
  { name: 'Best Sellers', note: 'Sales analytics in Phase 8' },
];

export function HomePage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-16 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-800">
              Phase 1 &middot; Foundation Ready
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Thoughtfully curated products, built for seamless shopping.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Welcome to {STORE_CONFIG.name}. Browse quality standalone products, pay securely in{' '}
              {STORE_CONFIG.currency} with Paystack, and track every order in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 sm:text-base"
              >
                Explore Shop
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:text-base"
              >
                Create Account
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="highlights-heading" className="py-14 sm:py-16">
        <Container>
          <h2 id="highlights-heading" className="sr-only">
            Why shop with {STORE_CONFIG.name}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section aria-labelledby="categories-heading" className="pb-16 sm:pb-24">
        <Container>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="categories-heading"
                className="text-2xl font-bold tracking-tight text-slate-900"
              >
                Storefront Preview
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Categories and products will load dynamically from Supabase in upcoming sprints.
              </p>
            </div>
            <Link
              to="/shop"
              className="text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              View catalog route &rarr;
            </Link>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {UPCOMING_CATEGORIES.map((category) => (
              <div
                key={category.name}
                className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-300 bg-white p-6"
              >
                <div className="aspect-video rounded-xl bg-gradient-to-br from-slate-100 to-brand-50" />
                <div className="mt-4">
                  <h3 className="text-base font-semibold text-slate-900">{category.name}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">{category.note}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
