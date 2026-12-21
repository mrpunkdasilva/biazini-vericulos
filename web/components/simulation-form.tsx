"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Container,
  Heading,
  Input,
  Region,
  Text,
} from "@opalacorp/ametista";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { buildSimulationMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function SimulationForm() {
  const [name, setName] = useState("");
  const [interest, setInterest] = useState("Hatch ou Sedan até R$ 60 mil");
  const [hasTradeIn, setHasTradeIn] = useState<"Sim" | "Não">("Não");
  const [downPayment, setDownPayment] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;

    const message = buildSimulationMessage({
      name,
      interest,
      hasTradeIn,
      downPayment,
    });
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
        <div>
          <Badge tone="danger" appearance="soft">
            Pré-simulação sem compromisso
          </Badge>
          <Heading
            id="simulacao-heading"
            level={2}
            className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Descubra hoje quais seminovos cabem no seu orçamento
          </Heading>
          <Text className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
            Em vez de perder horas comparando anúncios soltos, envie seu perfil em 1 minuto.
            Nossa equipe responde no WhatsApp com os veículos disponíveis no pátio que combinam
            com o que você procura.
          </Text>

          <ul className="mt-6 space-y-3 text-sm text-zinc-200">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
              <span>Atendimento humano direto com a loja em Franco da Rocha</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
              <span>Simulação de financiamento com ou sem veículo usado na troca</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
              <span>Privacidade garantida: nenhum dado fica salvo neste site (LGPD)</span>
            </li>
          </ul>
        </div>

        <Card variant="elevated" className="border-zinc-200 bg-white p-6 text-zinc-950 sm:p-8">
          <div className="mb-5 border-b border-zinc-100 pb-4">
            <p className="text-base font-bold text-zinc-950">Receba opções direto no WhatsApp</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Preencha os 4 campos abaixo para iniciar seu atendimento personalizado.
            </p>
          </div>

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

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-medium text-zinc-800">
                  Tem carro na troca?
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

              <Input
                label="Entrada aproximada"
                type="text"
                value={downPayment}
                onChange={(event) => setDownPayment(event.target.value)}
                placeholder="Ex.: R$ 15.000 ou A definir"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                endIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Quero simular pelo WhatsApp
              </Button>
            </div>

            {submittedUrl && (
              <Text className="text-center text-xs text-emerald-700">
                Mensagem pronta! Caso não tenha aberto automaticamente,{" "}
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

            <Text className="text-center text-xs text-zinc-500">
              Simulação inicial sujeita à análise de crédito das instituições financeiras parceiras.
            </Text>
          </form>
        </Card>
      </Container>
    </Region>
  );
}
