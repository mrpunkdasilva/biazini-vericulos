"use client";

import { ButtonLink, Container, LandmarkHeader, Nav } from "@opalacorp/ametista";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const GENERAL_WHATSAPP_URL = buildWhatsAppUrl(
  "Olá, Biazini Veículos! Vim pelo site e gostaria de falar com um consultor."
);

export function Header() {
  return (
    <LandmarkHeader className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 text-white backdrop-blur-sm">
      <Container className="flex items-center justify-between py-2.5">
        <a href="/" className="flex items-center gap-3">
          <img
            src="/logo.jpeg"
            alt="Biazini Veículos — Seminovos em Franco da Rocha - SP"
            width={180}
            height={64}
            className="h-14 w-auto rounded-lg object-contain sm:h-16"
          />
        </a>

        <Nav
          aria-label="Navegação principal"
          className="hidden items-center gap-6 text-sm font-medium text-zinc-300 md:flex"
        >
          <a href="/" className="transition hover:text-white">
            Início
          </a>
          <a href="/estoque" className="transition hover:text-white">
            Estoque
          </a>
          <a href="/#como-funciona" className="transition hover:text-white">
            Como funciona
          </a>
          <a href="/#simulacao" className="transition hover:text-white">
            Simulação
          </a>
          <a href="/#duvidas" className="transition hover:text-white">
            Dúvidas
          </a>
          <a href="/#localizacao" className="transition hover:text-white">
            Localização
          </a>
        </Nav>

        <ButtonLink
          href={GENERAL_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          variant="primary"
          size="sm"
          startIcon={<MessageCircle className="h-4 w-4" aria-hidden="true" />}
        >
          WhatsApp
        </ButtonLink>
      </Container>
    </LandmarkHeader>
  );
}
