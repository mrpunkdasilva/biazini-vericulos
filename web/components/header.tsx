"use client";

import { useState } from "react";
import {
  Box,
  Button,
  ButtonLink,
  CloseIcon,
  Container,
  Img,
  LandmarkHeader,
  Link,
  MenuIcon,
  Nav,
  WhatsAppIcon,
} from "@opalacorp/ametista";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const GENERAL_WHATSAPP_URL = buildWhatsAppUrl(
  "Olá, Biazini Veículos! Vim pelo site e gostaria de falar com um consultor."
);

const NAV_LINKS = [
  { href: "/", label: "Início" },
  { href: "/estoque", label: "Estoque" },
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#simulacao", label: "Simulação" },
  { href: "/#duvidas", label: "Dúvidas" },
  { href: "/#localizacao", label: "Localização" },
] as const;

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <LandmarkHeader className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 text-white backdrop-blur-sm">
      <Container className="flex items-center justify-between py-2.5">
        <Link href="/" variant="inherit" underline="none" className="flex items-center gap-3">
          <Img
            src="/logo.jpeg"
            alt="Biazini Veículos — Seminovos em Franco da Rocha - SP"
            width={180}
            height={64}
            fit="contain"
            radius="lg"
            className="h-14 w-auto sm:h-16"
          />
        </Link>

        {/* Desktop nav */}
        <Nav
          aria-label="Navegação principal"
          className="hidden items-center gap-6 text-sm font-medium text-zinc-300 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              variant="inherit"
              underline="none"
              className="transition hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </Nav>

        <Box className="flex items-center gap-2">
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

          <Box className="md:hidden">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? (
                <CloseIcon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <MenuIcon className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
          </Box>
        </Box>
      </Container>

      {/* Mobile nav */}
      {menuOpen && (
        <Box className="border-t border-zinc-800 bg-zinc-950 md:hidden">
          <Container className="py-4">
            <Nav aria-label="Navegação mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  variant="inherit"
                  underline="none"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-900 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </Nav>
          </Container>
        </Box>
      )}
    </LandmarkHeader>
  );
}
