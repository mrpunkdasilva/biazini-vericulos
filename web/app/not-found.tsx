"use client";

import { Box, ButtonLink, Container, Heading, Text } from "@opalacorp/ametista";

export default function NotFoundPage() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <Heading level={1} className="text-3xl font-bold">
        Página não encontrada
      </Heading>
      <Text className="mt-3 max-w-md text-[var(--color-text-muted)]">
        O endereço acessado não existe ou foi movido. Volte para a página inicial da Biazini
        Veículos.
      </Text>
      <Box className="mt-6">
        <ButtonLink href="/" variant="primary" size="md">
          Voltar ao início
        </ButtonLink>
      </Box>
    </Container>
  );
}
