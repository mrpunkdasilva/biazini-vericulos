"use client";

import { Container, LandmarkFooter, Text } from "@opalacorp/ametista";

export function Footer() {
  return (
    <LandmarkFooter className="border-t border-zinc-800 bg-zinc-950 py-8 text-center text-zinc-400">
      <Container>
        <Text className="text-xs text-zinc-300">
          Biazini Comércio de Veículos, Motos e Caminhões Limitada · CNPJ 44.539.985/0001-01 ·
          Rua Doutor Hamilton Prado, 801 — Franco da Rocha, SP
        </Text>
        <Text className="mt-1.5 text-[11px] text-zinc-500">
          Protótipo de demonstração comercial — Opala Consultoria
        </Text>
      </Container>
    </LandmarkFooter>
  );
}
