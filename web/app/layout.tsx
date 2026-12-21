import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Providers } from "@/components/providers";
import "./globals.css";

// Note: confirm final production domain registration before go-live.
const SITE_URL = "https://biaziniveiculos.com.br";
const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Rua+Doutor+Hamilton+Prado+801+Franco+da+Rocha+SP";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Biazini Veículos | Carros Seminovos e Usados em Franco da Rocha - SP",
    template: "%s | Biazini Veículos",
  },
  description:
    "Loja de carros seminovos e usados em Franco da Rocha - SP. Simule financiamento, avalie seu usado na troca e negocie direto pelo WhatsApp com quem tem nota 4,8 no Google.",
  keywords: [
    "Biazini Veículos",
    "carros seminovos Franco da Rocha",
    "revenda de veículos Franco da Rocha",
    "carros usados Franco da Rocha",
    "financiamento de veículos Franco da Rocha",
    "troca de carro usado Franco da Rocha",
    "loja de carros Caieiras Francisco Morato",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/icon.jpeg", type: "image/jpeg" }],
    shortcut: ["/icon.jpeg"],
    apple: [{ url: "/icon.jpeg" }],
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Biazini Veículos",
    title: "Biazini Veículos | Carros Seminovos em Franco da Rocha - SP",
    description:
      "Simule financiamento ou avalie seu usado na troca em 1 minuto direto pelo WhatsApp. Atendimento transparente na Rua Dr. Hamilton Prado, 801.",
    images: [
      {
        url: "/logo.jpeg",
        width: 1200,
        height: 900,
        alt: "Biazini Veículos — Seminovos em Franco da Rocha, SP",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Biazini Veículos | Seminovos em Franco da Rocha - SP",
    description:
      "Compra, venda, troca e financiamento de seminovos em Franco da Rocha. Simule direto pelo WhatsApp.",
    images: ["/logo.jpeg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AutoDealer",
      "@id": `${SITE_URL}/#autodealer`,
      name: "Biazini Veículos",
      legalName: "Biazini Comércio de Veículos, Motos e Caminhões Limitada",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.jpeg`,
      image: `${SITE_URL}/logo.jpeg`,
      telephone: "+55-11-94189-5523",
      hasMap: GOOGLE_MAPS_URL,
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Rua Doutor Hamilton Prado, 801",
        addressLocality: "Franco da Rocha",
        addressRegion: "SP",
        addressCountry: "BR",
      },
      areaServed: [
        "Franco da Rocha",
        "Francisco Morato",
        "Caieiras",
        "Mairiporã",
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+55-11-94189-5523",
          contactType: "sales",
          availableLanguage: "Portuguese",
        },
        {
          "@type": "ContactPoint",
          telephone: "+55-11-4819-7611",
          contactType: "customer service",
          availableLanguage: "Portuguese",
        },
      ],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "09:00",
          closes: "18:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Saturday"],
          opens: "09:00",
          closes: "14:00",
        },
      ],
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.8",
        reviewCount: "58",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Biazini Veículos",
      inLanguage: "pt-BR",
      publisher: {
        "@id": `${SITE_URL}/#autodealer`,
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "Posso simular financiamento antes de escolher um carro específico?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sim. Basta informar no formulário a faixa de valor ou categoria desejada (hatch, sedan, SUV ou utilitário) e a entrada aproximada. A equipe retorna no WhatsApp com opções compatíveis disponíveis no pátio.",
          },
        },
        {
          "@type": "Question",
          name: "A Biazini Veículos aceita carro usado na troca?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sim. Você pode sinalizar na simulação que possui veículo na troca para que a equipe faça uma pré-avaliação e agilize sua negociação.",
          },
        },
        {
          "@type": "Question",
          name: "Preciso ir até a loja para iniciar a negociação?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Não. Todo o primeiro atendimento, envio de opções e simulação inicial é feito direto pelo WhatsApp (11) 94189-5523, para você ir à loja apenas quando já tiver o cenário alinhado.",
          },
        },
        {
          "@type": "Question",
          name: "Quais cidades a Biazini Veículos atende?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "A loja fica no Centro de Franco da Rocha e atende clientes de toda a região, incluindo Francisco Morato, Caieiras, Mairiporã e Grande São Paulo.",
          },
        },
        {
          "@type": "Question",
          name: "Qual é o endereço e horário de funcionamento?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Rua Doutor Hamilton Prado, 801 — Centro / Vila Irma, Franco da Rocha - SP. Funcionamento de segunda a sexta, das 09h às 18h, e aos sábados, das 09h às 14h.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-white font-sans text-zinc-950 antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Providers>
          <Header />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
