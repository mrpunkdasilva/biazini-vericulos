"use client";

import {
  ButtonLink,
  Container,
  LandmarkHeader,
  Link,
  Nav,
  WhatsAppIcon,
} from "@opalacorp/ametista";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const GENERAL_WHATSAPP_URL = buildWhatsAppUrl(
  "Olá, Biazini Veículos! Vim pelo site e gostaria de falar com um consultor."
);

export function Header() {
  return (
    <LandmarkHeader className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 text-white backdrop-blur-sm">
      <Container className="flex items-center justify-between py-2.5">
        <Link href="/" variant="inherit" underline="none" className="flex items-center gap-3">
          <img
            src="/logo.jpeg"
            alt="Biazini Veículos — Seminovos em Franco da Rocha - SP"
            width={180}
            height={64}
            className="h-14 w-auto rounded-lg object-contain sm:h-16"
          />
        </Link>

        <Nav
          aria-label="Navegação principal"
          className="hidden items-center gap-6 text-sm font-medium text-zinc-300 md:flex"
        >
          <Link href="/" variant="inherit" underline="none" className="transition hover:text-white">
            Início
          </Link>
          <Link
            href="/estoque"
            variant="inherit"
            underline="none"
            className="transition hover:text-white"
          >
            Estoque
          </Link>
          <Link
            href="/#como-funciona"
            variant="inherit"
            underline="none"
            className="transition hover:text-white"
          >
            Como funciona
          </Link>
          <Link
            href="/#simulacao"
            variant="inherit"
            underline="none"
            className="transition hover:text-white"
          >
            Simulação
          </Link>
          <Link
            href="/#duvidas"
            variant="inherit"
            underline="none"
            className="transition hover:text-white"
          >
            Dúvidas
          </Link>
          <Link
            href="/#localizacao"
            variant="inherit"
            underline="none"
            className="transition hover:text-white"
          >
            Localização
          </Link>
        </Nav>

        <ButtonLink
          href={GENERAL_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          variant="primary"
          size="sm"
          startIcon={<WhatsAppIcon className="h-4 w-4" aria-hidden="true" />}
        >
          WhatsApp
        </ButtonLink>
      </Container>
    </LandmarkHeader>
  );
}
