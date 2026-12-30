import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { getPathname } from "@/i18n/navigation";
import { CONSULTA_COPY, CONSULTA_PATH } from "@/lib/consulta";
import { BOOKING_URL } from "@/lib/pre-auditoria";

const button =
  "mt-10 inline-flex items-center bg-brand-accent px-6 py-3 font-medium tracking-[0.04em] text-background transition-colors duration-200 hover:bg-brand-accent-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: CONSULTA_COPY.metaTitle,
    description: CONSULTA_COPY.metaDescription,
    alternates: { canonical: getPathname({ locale: "es", href: CONSULTA_PATH }) },
  };
}

export default async function ConsultaGratisPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Header />
      <main className="pt-[72px] bg-background text-foreground">
        <section className="py-16 sm:py-24">
          <Container className="max-w-[1080px]">
            <h1 className="text-4xl sm:text-5xl font-medium leading-tight tracking-[-0.04em]">
              {CONSULTA_COPY.heading}
            </h1>
            <p className="mt-6 max-w-[660px] text-base sm:text-lg font-light leading-relaxed">{CONSULTA_COPY.subtitle}</p>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {CONSULTA_COPY.points.map((point, i) => (
                <li key={point.title} className="border border-brand-border p-6 lg:p-8">
                  <span aria-hidden="true" className="flex size-10 items-center justify-center bg-brand-accent font-bold text-background">
                    {i + 1}
                  </span>
                  <h2 className="mt-6 text-[20px] font-medium leading-snug tracking-[-0.02em]">{point.title}</h2>
                  <p className="mt-3 text-[15px] font-light leading-relaxed text-brand-muted">{point.body}</p>
                </li>
              ))}
            </ol>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className={button}>
              {CONSULTA_COPY.cta}
            </a>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
