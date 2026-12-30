import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Benchmark } from "@/components/sections/Benchmark";
import { Link, getPathname } from "@/i18n/navigation";
import { BENCHMARK_COPY, BENCHMARK_PATH } from "@/lib/benchmark";
import { CONSULTA_PATH } from "@/lib/consulta";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: BENCHMARK_COPY.metaTitle,
    description: BENCHMARK_COPY.metaDescription,
    alternates: { canonical: getPathname({ locale: "es", href: BENCHMARK_PATH }) },
  };
}

export default async function BenchmarkPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Header />
      <main className="pt-[72px] bg-background text-foreground">
        <section className="py-16 sm:py-24">
          <Container className="max-w-[960px]">
            <h1 className="text-4xl sm:text-5xl font-medium leading-tight tracking-[-0.04em]">
              {BENCHMARK_COPY.name}
            </h1>
            <p className="mt-6 mb-12 max-w-[660px] text-base sm:text-lg font-light leading-relaxed">
              {BENCHMARK_COPY.subtitle}
            </p>

            <Benchmark />

            <p className="mt-10 text-[14px] font-light leading-relaxed text-brand-muted">
              <strong className="font-medium text-foreground">Metodología:</strong> {BENCHMARK_COPY.methodology}
            </p>

            <div className="mt-14 border-t border-brand-border pt-8">
              <h2 className="text-[20px] font-medium tracking-[-0.02em]">{BENCHMARK_COPY.ctaHeading}</h2>
              <p className="mt-2 font-light text-brand-muted">{BENCHMARK_COPY.ctaBody}</p>
              <Link
                href={CONSULTA_PATH}
                className="mt-6 inline-flex items-center border border-foreground px-6 py-3 font-medium tracking-[0.04em] transition-colors duration-200 hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                {BENCHMARK_COPY.ctaButton}
              </Link>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
