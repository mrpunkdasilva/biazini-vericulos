"use client";

import { useState } from "react";
import {
  ArrowRightIcon,
  Box,
  Button,
  Card,
  CheckCircleIcon,
  Container,
  CurrencyInput,
  Heading,
  Input,
  Link,
  List,
  ListItem,
  Region,
  ShieldCheckIcon,
  Text,
} from "@opalacorp/ametista";
import { formatPriceBRL } from "@/lib/format";
import { buildSimulationMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function SimulationForm() {
  const [name, setName] = useState("");
  const [interest, setInterest] = useState("Hatch ou Sedan até R$ 60 mil");
  const [hasTradeIn, setHasTradeIn] = useState<"Sim" | "Não">("Não");
  const [downPaymentCents, setDownPaymentCents] = useState("");
  const [downPaymentNumeric, setDownPaymentNumeric] = useState(0);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;

    const downPaymentText = downPaymentNumeric > 0 ? formatPriceBRL(downPaymentNumeric) : "";
    const message = buildSimulationMessage({
      name,
      interest,
      hasTradeIn,
      downPayment: downPaymentText,
    });

    // Register non-sensitive intent in internal leads queue without delaying WhatsApp open
    void fetch("/api/leads", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: name.trim(),
        interest,
        hasTradeIn,
        downPaymentHint: downPaymentText || undefined,
        source: "simulacao_home",
      }),
    }).catch(() => {});

    const url = buildWhatsAppUrl(message);
    setSubmittedUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <Region
      id="simulacao"
      aria-labelledby="simulacao-heading"
      className="bg-zinc-950 py-16 text-white lg:py-20"
    >
      <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <Box>
          <Heading
            id="simulacao-heading"
            level={2}
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Descubra hoje quais seminovos cabem no seu orçamento
          </Heading>
          <Text className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
            Em vez de perder horas comparando anúncios soltos, envie seu perfil em 1 minuto.
            Nossa equipe responde no WhatsApp com os veículos disponíveis no pátio que combinam
            com o que você procura.
          </Text>

          <List className="mt-6 space-y-3">
            <ListItem className="flex items-start gap-2.5">
              <CheckCircleIcon
                className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                aria-hidden="true"
              />
              <Text className="text-sm text-zinc-200">
                Atendimento humano direto com a loja em Franco da Rocha
              </Text>
            </ListItem>
            <ListItem className="flex items-start gap-2.5">
              <CheckCircleIcon
                className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                aria-hidden="true"
              />
              <Text className="text-sm text-zinc-200">
                Simulação de financiamento com ou sem veículo usado na troca
              </Text>
            </ListItem>
            <ListItem className="flex items-start gap-2.5">
              <ShieldCheckIcon
                className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                aria-hidden="true"
              />
              <Text className="text-sm text-zinc-200">
                Privacidade garantida (LGPD): não pedimos CPF e usamos estes dados apenas para retornar sua simulação
              </Text>
            </ListItem>
          </List>
        </Box>

        <Card variant="elevated" className="border-zinc-200 bg-white p-6 text-zinc-950 sm:p-8">
          <Box className="mb-5 border-b border-zinc-100 pb-4">
            <Text className="text-base font-bold text-zinc-950">
              Receba opções direto no WhatsApp
            </Text>
            <Text className="mt-0.5 text-xs text-zinc-500">
              Preencha os 4 campos abaixo para iniciar seu atendimento personalizado.
            </Text>
          </Box>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Seu nome"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Carlos Silva"
            />

            <Input
              label="Qual categoria ou faixa de valor procura?"
              type="text"
              required
              value={interest}
              onChange={(event) => setInterest(event.target.value)}
            />

            <Box className="grid gap-4 sm:grid-cols-2">
              <Box>
                <Text className="text-sm font-medium text-zinc-800">Tem carro na troca?</Text>
                <Box className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["Não", "Sim"] as const).map((option) => (
                    <Button
                      key={option}
                      type="button"
                      size="sm"
                      variant={hasTradeIn === option ? "primary" : "secondary"}
                      onClick={() => setHasTradeIn(option)}
                    >
                      {option}
                    </Button>
                  ))}
                </Box>
              </Box>

              <CurrencyInput
                label="Entrada aproximada"
                locale="pt-BR"
                currency="BRL"
                value={downPaymentCents}
                onValueChange={(_masked, raw) => setDownPaymentCents(raw)}
                onNumericChange={(val) => setDownPaymentNumeric(Math.max(0, val))}
                placeholder="R$ 0,00"
              />
            </Box>

            <Box className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                endIcon={<ArrowRightIcon className="h-4 w-4" aria-hidden="true" />}
              >
                Quero simular pelo WhatsApp
              </Button>
            </Box>

            {submittedUrl && (
              <Text className="text-center text-xs text-emerald-700">
                Mensagem pronta! Caso não tenha aberto automaticamente,{" "}
                <Link href={submittedUrl} external showExternalIcon={false}>
                  clique aqui para abrir o WhatsApp
                </Link>
                .
              </Text>
            )}

            <Text className="text-center text-xs text-zinc-500">
              Simulação inicial sujeita à análise de crédito das instituições financeiras parceiras.
            </Text>
          </form>
        </Card>
      </Container>
    </Region>
  );
}
