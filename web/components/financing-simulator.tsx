"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  Badge,
  Box,
  Button,
  ButtonLink,
  CalculatorIcon,
  Card,
  Container,
  CurrencyInput,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  DropletIcon,
  Form,
  GaugeIcon,
  Heading,
  Img,
  Input,
  Link,
  PaletteIcon,
  Region,
  SettingsIcon,
  ShieldCheckIcon,
  Span,
  Text,
  WhatsAppIcon,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import {
  calculateFinancingEstimate,
  DEFAULT_MONTHLY_RATE,
  FINANCING_TERMS,
  type FinancingTerm,
} from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type { Vehicle } from "@/lib/types";
import { buildFinancingMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const DOWN_PAYMENT_PRESETS = [0.2, 0.3, 0.5] as const;

export function FinancingSimulator({ vehicle }: { vehicle: Vehicle }) {
  const initialDownPayment = Math.round(vehicle.price * 0.2);

  const [downPaymentCents, setDownPaymentCents] = useState(String(initialDownPayment * 100));
  const [downPaymentNumeric, setDownPaymentNumeric] = useState(initialDownPayment);
  const [months, setMonths] = useState<FinancingTerm>(48);
  const [name, setName] = useState("");
  const [hasTradeIn, setHasTradeIn] = useState<"Não" | "Sim">("Não");
  const [tradeInDetails, setTradeInDetails] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const estimate = useMemo(
    () =>
      calculateFinancingEstimate({
        vehiclePrice: vehicle.price,
        downPayment: downPaymentNumeric,
        months,
        monthlyRate: DEFAULT_MONTHLY_RATE,
      }),
    [vehicle.price, downPaymentNumeric, months]
  );

  const vehicleTitle = `${vehicle.brand} ${vehicle.model}`;

  function applyPreset(presetValue: number) {
    setDownPaymentNumeric(presetValue);
    setDownPaymentCents(String(Math.round(presetValue * 100)));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;

    const message = buildFinancingMessage({
      name,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      price: vehicle.price,
      downPayment: estimate.downPayment,
      financedAmount: estimate.financedAmount,
      months: estimate.months,
      estimatedInstallment: estimate.estimatedInstallment,
      hasTradeIn,
      tradeInDetails,
      slug: vehicle.slug,
    });
    const url = buildWhatsAppUrl(message);
    setSubmittedUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <Region aria-labelledby="financiamento-heading" className="bg-zinc-50 py-10">
      <Container>
        <Box className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink
            href={`/estoque/${vehicle.slug}`}
            variant="tertiary"
            size="sm"
            startIcon={<ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />}
          >
            Voltar para {vehicleTitle}
          </ButtonLink>
          <Badge tone="danger" appearance="soft">
            <CalculatorIcon className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
            Simulador estimativo
          </Badge>
        </Box>

        <Box className="grid gap-8 lg:grid-cols-12">
          {/* Left column: simulator form */}
          <Box className="lg:col-span-7">
            <Card variant="elevated" className="border-zinc-200 bg-white p-6 sm:p-8">
              <Heading
                id="financiamento-heading"
                level={1}
                className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl"
              >
                Simular financiamento ou troca
              </Heading>
              <Text className="mt-1.5 text-sm text-zinc-600">
                Ajuste a entrada e o prazo para ver uma estimativa imediata. Depois, envie para o
                WhatsApp da Biazini Veículos receber a proposta oficial.
              </Text>

              <Form onSubmit={handleSubmit} spacing="lg" className="mt-6">
                {/* Down payment using Ametista CurrencyInput */}
                <Box>
                  <CurrencyInput
                    label="Valor da entrada"
                    locale="pt-BR"
                    currency="BRL"
                    value={downPaymentCents}
                    onValueChange={(_masked, raw) => setDownPaymentCents(raw)}
                    onNumericChange={(value) =>
                      setDownPaymentNumeric(Math.min(vehicle.price, Math.max(0, value)))
                    }
                    hint={`Máximo: ${formatPriceBRL(vehicle.price)}`}
                  />
                  <Box className="mt-2.5 flex flex-wrap gap-2">
                    {DOWN_PAYMENT_PRESETS.map((ratio) => {
                      const presetValue = Math.round(vehicle.price * ratio);
                      const isActive = Math.round(estimate.downPayment) === presetValue;
                      return (
                        <Button
                          key={ratio}
                          type="button"
                          size="sm"
                          variant={isActive ? "primary" : "tertiary"}
                          onClick={() => applyPreset(presetValue)}
                        >
                          {Math.round(ratio * 100)}% ({formatPriceBRL(presetValue)})
                        </Button>
                      );
                    })}
                  </Box>
                </Box>

                {/* Term selector */}
                <Box>
                  <Text className="text-sm font-medium text-zinc-800">
                    Prazo desejado (parcelas)
                  </Text>
                  <Box className="mt-2 grid grid-cols-5 gap-2">
                    {FINANCING_TERMS.map((term) => (
                      <Button
                        key={term}
                        type="button"
                        size="sm"
                        variant={months === term ? "primary" : "secondary"}
                        onClick={() => setMonths(term)}
                      >
                        {term}x
                      </Button>
                    ))}
                  </Box>
                </Box>

                {/* Estimated result box */}
                <Box className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 text-white">
                  <Box className="grid gap-4 sm:grid-cols-2">
                    <Box>
                      <Text className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                        Valor financiado
                      </Text>
                      <Text className="mt-1 text-xl font-bold text-white">
                        {formatPriceBRL(estimate.financedAmount)}
                      </Text>
                    </Box>
                    <Box>
                      <Text className="text-xs font-medium uppercase tracking-wide text-red-400">
                        Parcela estimada ({estimate.months}x)
                      </Text>
                      <Text className="mt-1 text-2xl font-extrabold text-white">
                        {formatPriceBRL(estimate.estimatedInstallment)}
                        <Span className="text-xs font-normal text-zinc-400"> /mês</Span>
                      </Text>
                    </Box>
                  </Box>
                  <Text className="mt-3 border-t border-zinc-800 pt-3 text-[11px] leading-relaxed text-zinc-400">
                    Estimativa ilustrativa com taxa de referência de 1,99% a.m. (sem IOF/TAC).
                    Condições finais e aprovação dependem da análise de crédito das financeiras
                    parceiras.
                  </Text>
                </Box>

                {/* Lead info */}
                <Box className="grid gap-4 border-t border-zinc-100 pt-5 sm:grid-cols-2">
                  <Input
                    label="Seu nome"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ex.: Carlos Silva"
                  />

                  <Box>
                    <Text className="text-sm font-medium text-zinc-800">
                      Vai colocar veículo na troca?
                    </Text>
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
                </Box>

                {hasTradeIn === "Sim" && (
                  <Input
                    label="Qual veículo na troca? (modelo e ano)"
                    type="text"
                    value={tradeInDetails}
                    onChange={(event) => setTradeInDetails(event.target.value)}
                    placeholder="Ex.: Gol 2016 1.0 completo"
                  />
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="justify-center whitespace-nowrap text-center"
                  startIcon={<WhatsAppIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                >
                  Enviar para o WhatsApp
                </Button>

                {submittedUrl && (
                  <Text className="text-center text-xs text-emerald-700">
                    Simulação pronta! Caso não tenha aberto automaticamente,{" "}
                    <Link href={submittedUrl} external showExternalIcon={false}>
                      clique aqui para abrir o WhatsApp
                    </Link>
                    .
                  </Text>
                )}

                <Box className="flex items-start justify-center gap-2 text-left text-[11px] leading-relaxed text-zinc-500">
                  <ShieldCheckIcon
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <Text className="text-[11px] leading-relaxed text-zinc-500">
                    Privacidade garantida: não coletamos CPF nem salvamos dados neste site (LGPD).
                  </Text>
                </Box>
              </Form>
            </Card>
          </Box>

          {/* Right column: selected vehicle summary */}
          <Box className="lg:col-span-5">
            <Card variant="outlined" className="overflow-hidden border-zinc-200 bg-white">
              <Box className="flex h-48 items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black">
                {vehicle.images[0] ? (
                  <Img
                    src={vehicle.images[0]}
                    alt={`${vehicleTitle} ${vehicle.year}`}
                    fit="cover"
                    className="h-full w-full"
                  />
                ) : (
                  <Box className="flex flex-col items-center gap-2 text-center">
                    <BrandBadge brand={vehicle.brand} size="md" />
                    <Span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      {vehicleTitle} · {vehicle.year}
                    </Span>
                  </Box>
                )}
              </Box>

              <Box className="p-6">
                <Box className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral" appearance="soft">
                    {vehicle.category}
                  </Badge>
                  <Badge tone="neutral" appearance="soft">
                    {vehicle.year}
                  </Badge>
                </Box>

                <Heading level={2} className="mt-3 text-xl font-extrabold text-zinc-950">
                  {vehicleTitle}
                </Heading>
                <Text className="text-sm text-zinc-500">{vehicle.version}</Text>

                <Text className="mt-4 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                  Preço base do veículo
                </Text>
                <Text className="text-2xl font-extrabold text-zinc-950">
                  {formatPriceBRL(vehicle.price)}
                </Text>

                <DescriptionList className="mt-5 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4 text-xs font-medium text-zinc-600">
                  <Box className="flex items-center gap-1.5">
                    <DescriptionTerm className="sr-only">Quilometragem</DescriptionTerm>
                    <GaugeIcon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <DescriptionDetails>{formatKm(vehicle.km)}</DescriptionDetails>
                  </Box>
                  <Box className="flex items-center gap-1.5">
                    <DescriptionTerm className="sr-only">Câmbio</DescriptionTerm>
                    <SettingsIcon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <DescriptionDetails>{vehicle.transmission}</DescriptionDetails>
                  </Box>
                  <Box className="flex items-center gap-1.5">
                    <DescriptionTerm className="sr-only">Combustível</DescriptionTerm>
                    <DropletIcon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <DescriptionDetails>{vehicle.fuel}</DescriptionDetails>
                  </Box>
                  <Box className="flex items-center gap-1.5">
                    <DescriptionTerm className="sr-only">Cor</DescriptionTerm>
                    <PaletteIcon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <DescriptionDetails>{vehicle.color}</DescriptionDetails>
                  </Box>
                </DescriptionList>
              </Box>
            </Card>
          </Box>
        </Box>
      </Container>
    </Region>
  );
}
