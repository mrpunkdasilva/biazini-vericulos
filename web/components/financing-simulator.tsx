"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Container,
  Heading,
  Input,
  Region,
  Text,
} from "@opalacorp/ametista";
import {
  ArrowLeft,
  Calculator,
  Fuel,
  Gauge,
  MessageCircle,
  Palette,
  Settings2,
  ShieldCheck,
} from "lucide-react";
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

  const [downPaymentInput, setDownPaymentInput] = useState(String(initialDownPayment));
  const [months, setMonths] = useState<FinancingTerm>(48);
  const [name, setName] = useState("");
  const [hasTradeIn, setHasTradeIn] = useState<"Não" | "Sim">("Não");
  const [tradeInDetails, setTradeInDetails] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const downPaymentNumeric = Math.max(0, Number(downPaymentInput.replace(/[^\d.]/g, "")) || 0);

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
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink
            href={`/estoque/${vehicle.slug}`}
            variant="tertiary"
            size="sm"
            startIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Voltar para {vehicleTitle}
          </ButtonLink>
          <Badge tone="danger" appearance="soft">
            <Calculator className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
            Simulador estimativo
          </Badge>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left column: simulator form */}
          <div className="lg:col-span-7">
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

              <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                {/* Down payment */}
                <div>
                  <Input
                    label="Valor da entrada (R$)"
                    type="number"
                    min={0}
                    max={vehicle.price}
                    step={500}
                    value={downPaymentInput}
                    onChange={(event) => setDownPaymentInput(event.target.value)}
                  />
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {DOWN_PAYMENT_PRESETS.map((ratio) => {
                      const presetValue = Math.round(vehicle.price * ratio);
                      const isActive = estimate.downPayment === presetValue;
                      return (
                        <Button
                          key={ratio}
                          type="button"
                          size="sm"
                          variant={isActive ? "primary" : "tertiary"}
                          onClick={() => setDownPaymentInput(String(presetValue))}
                        >
                          {Math.round(ratio * 100)}% ({formatPriceBRL(presetValue)})
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* Term selector */}
                <div>
                  <span className="block text-sm font-medium text-zinc-800">
                    Prazo desejado (parcelas)
                  </span>
                  <div className="mt-2 grid grid-cols-5 gap-2">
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
                  </div>
                </div>

                {/* Estimated result box */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 text-white">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                        Valor financiado
                      </p>
                      <p className="mt-1 text-xl font-bold text-white">
                        {formatPriceBRL(estimate.financedAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-red-400">
                        Parcela estimada ({estimate.months}x)
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-white">
                        {formatPriceBRL(estimate.estimatedInstallment)}
                        <span className="text-xs font-normal text-zinc-400"> /mês</span>
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 border-t border-zinc-800 pt-3 text-[11px] leading-relaxed text-zinc-400">
                    Estimativa ilustrativa com taxa de referência de 1,99% a.m. (sem IOF/TAC).
                    Condições finais e aprovação dependem da análise de crédito das financeiras
                    parceiras.
                  </p>
                </div>

                {/* Lead info */}
                <div className="grid gap-4 border-t border-zinc-100 pt-5 sm:grid-cols-2">
                  <Input
                    label="Seu nome"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ex.: Carlos Silva"
                  />

                  <div>
                    <span className="block text-sm font-medium text-zinc-800">
                      Vai colocar veículo na troca?
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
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
                    </div>
                  </div>
                </div>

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
                  startIcon={<MessageCircle className="h-4 w-4" aria-hidden="true" />}
                >
                  Enviar simulação para o WhatsApp
                </Button>

                {submittedUrl && (
                  <Text className="text-center text-xs text-emerald-700">
                    Simulação pronta! Caso não tenha aberto automaticamente,{" "}
                    <a
                      href={submittedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                    >
                      clique aqui para abrir o WhatsApp
                    </a>
                    .
                  </Text>
                )}

                <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-zinc-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                  Privacidade garantida: não coletamos CPF nem salvamos dados neste site (LGPD).
                </p>
              </form>
            </Card>
          </div>

          {/* Right column: selected vehicle summary */}
          <div className="lg:col-span-5">
            <Card variant="outlined" className="overflow-hidden border-zinc-200 bg-white">
              <div className="flex h-48 items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black">
                {vehicle.images[0] ? (
                  <img
                    src={vehicle.images[0]}
                    alt={`${vehicleTitle} ${vehicle.year}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <BrandBadge brand={vehicle.brand} size="md" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      {vehicleTitle} · {vehicle.year}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral" appearance="soft">
                    {vehicle.category}
                  </Badge>
                  <Badge tone="neutral" appearance="soft">
                    {vehicle.year}
                  </Badge>
                </div>

                <Heading level={2} className="mt-3 text-xl font-extrabold text-zinc-950">
                  {vehicleTitle}
                </Heading>
                <Text className="text-sm text-zinc-500">{vehicle.version}</Text>

                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                  Preço base do veículo
                </p>
                <p className="text-2xl font-extrabold text-zinc-950">
                  {formatPriceBRL(vehicle.price)}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4 text-xs font-medium text-zinc-600">
                  <div className="flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <span>{formatKm(vehicle.km)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Settings2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <span>{vehicle.transmission}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Fuel className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <span>{vehicle.fuel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    <span>{vehicle.color}</span>
                  </div>
                </dl>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </Region>
  );
}
