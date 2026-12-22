"use client";

import {
  Badge,
  Box,
  ButtonLink,
  Card,
  ClockIcon,
  Container,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Heading,
  HelpCircleIcon,
  List,
  ListItem,
  MapPinIcon,
  PhoneIcon,
  Region,
  ShieldCheckIcon,
  StarIcon,
  Text,
  WhatsAppIcon,
} from "@opalacorp/ametista";
import { SimulationForm } from "@/components/simulation-form";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const GENERAL_WHATSAPP_URL = buildWhatsAppUrl(
  "Olá, Biazini Veículos! Vim pelo site e gostaria de falar com um consultor."
);

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Rua+Doutor+Hamilton+Prado+801+Franco+da+Rocha+SP";

const FAQ_ITEMS = [
  {
    question: "Posso simular financiamento antes de escolher um carro específico?",
    answer:
      "Sim. Basta informar no formulário a faixa de valor ou categoria desejada (hatch, sedan, SUV ou utilitário) e a entrada aproximada. Nossa equipe retorna no WhatsApp com as opções disponíveis no pátio que cabem no seu perfil.",
  },
  {
    question: "A Biazini Veículos aceita meu carro usado na troca?",
    answer:
      "Sim. Sinalize na simulação que você tem um veículo na troca para agilizar a pré-avaliação e montar uma condição justa desde o primeiro contato.",
  },
  {
    question: "Preciso ir até a loja para saber os valores e condições?",
    answer:
      "Não. Você resolve toda a etapa inicial direto pelo WhatsApp (11) 94189-5523 e vai até a loja em Franco da Rocha apenas para conferir o veículo pessoalmente e fechar negócio.",
  },
  {
    question: "Quais cidades a loja atende além de Franco da Rocha?",
    answer:
      "Atendemos compradores de Franco da Rocha e de toda a região, incluindo Francisco Morato, Caieiras, Mairiporã e Grande São Paulo.",
  },
  {
    question: "Onde fica a loja e qual o horário de atendimento?",
    answer:
      "Rua Doutor Hamilton Prado, 801 — Centro / Vila Irma, Franco da Rocha - SP. Atendimento presencial de segunda a sexta, das 09h às 18h, e aos sábados, das 09h às 14h.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero (30% black/graphite + 10% red CTA) */}
      <Region
        aria-labelledby="hero-heading"
        className="relative overflow-hidden bg-zinc-950 py-16 text-white lg:py-24"
      >
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <Box className="lg:col-span-7">
            <Badge tone="danger" appearance="soft">
              <StarIcon
                className="mr-1.5 inline h-3.5 w-3.5 fill-red-500 text-red-500"
                aria-hidden="true"
              />
              4,8 estrelas no Google (~58 avaliações) · Franco da Rocha - SP
            </Badge>

            <Heading
              id="hero-heading"
              level={1}
              className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              Seminovos selecionados em Franco da Rocha, com negociação direta e sem burocracia.
            </Heading>

            <Text className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              Esqueça anúncios confusos e respostas demoradas. Faça sua pré-simulação em 1 minuto,
              avalie seu usado na troca e receba condições reais direto no WhatsApp da Biazini
              Veículos.
            </Text>

            <Box className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/estoque" variant="primary" size="lg">
                Ver estoque disponível
              </ButtonLink>
              <ButtonLink
                href="#simulacao"
                variant="secondary"
                size="lg"
                startIcon={<WhatsAppIcon className="h-4 w-4 text-red-400" aria-hidden="true" />}
              >
                Simular financiamento ou troca
              </ButtonLink>
            </Box>

            <Text className="mt-4 text-xs text-zinc-400">
              Atendimento direto com a loja na Rua Dr. Hamilton Prado, 801 · Sem compromisso
            </Text>
          </Box>

          <Box className="lg:col-span-5">
            <Card variant="outlined" className="border-zinc-800 bg-zinc-900/90 p-6 text-white">
              <Box className="mb-5 flex justify-center rounded-xl bg-black p-4">
                <img
                  src="/logo.jpeg"
                  alt="Biazini Veículos — Seminovos em Franco da Rocha"
                  width={360}
                  height={240}
                  className="h-32 w-auto object-contain"
                />
              </Box>

              <List className="space-y-3.5 text-sm text-zinc-200">
                <ListItem className="flex items-start gap-3">
                  <ShieldCheckIcon
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                  <Box>
                    <Text className="font-semibold text-white">Transparência do início ao fim</Text>
                    <Text className="text-zinc-400">
                      Informações claras sobre conservação, histórico e condições de pagamento.
                    </Text>
                  </Box>
                </ListItem>
                <ListItem className="flex items-start gap-3">
                  <WhatsAppIcon
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                  <Box>
                    <Text className="font-semibold text-white">Agilidade na troca e no crédito</Text>
                    <Text className="text-zinc-400">
                      Avaliação justa do seu usado e encaminhamento rápido para financiamento.
                    </Text>
                  </Box>
                </ListItem>
                <ListItem className="flex items-start gap-3">
                  <MapPinIcon
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                  <Box>
                    <Text className="font-semibold text-white">Loja física no Centro</Text>
                    <Text className="text-zinc-400">
                      Fácil acesso na Rua Dr. Hamilton Prado, 801 — Franco da Rocha, SP.
                    </Text>
                  </Box>
                </ListItem>
              </List>
            </Card>
          </Box>
        </Container>
      </Region>

      {/* Conversion flow (60% light neutral surface) */}
      <Region
        id="como-funciona"
        aria-labelledby="como-funciona-heading"
        className="bg-white py-16"
      >
        <Container>
          <Box className="max-w-2xl">
            <Badge tone="neutral" appearance="soft">
              Atendimento sem enrolação
            </Badge>
            <Heading
              id="como-funciona-heading"
              level={2}
              className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl"
            >
              Do primeiro contato até a chave na mão, sem perder tempo
            </Heading>
            <Text className="mt-2 text-sm text-zinc-600 sm:text-base">
              Em vez de garimpar vários portais diferentes, você fala direto com quem decide na
              loja e já chega no pátio com tudo encaminhado.
            </Text>
          </Box>

          <Box className="mt-8 grid gap-6 md:grid-cols-3">
            <Card variant="outlined" className="border-zinc-200 bg-zinc-50 p-6">
              <Badge tone="danger" appearance="solid">
                Passo 1
              </Badge>
              <Heading level={3} className="mt-4 text-lg font-bold text-zinc-950">
                Conte o que você procura
              </Heading>
              <Text className="mt-2 text-sm text-zinc-600">
                Informe sua faixa de investimento, se possui carro na troca e quanto pretende usar
                de entrada.
              </Text>
            </Card>

            <Card variant="outlined" className="border-zinc-200 bg-zinc-50 p-6">
              <Badge tone="danger" appearance="solid">
                Passo 2
              </Badge>
              <Heading level={3} className="mt-4 text-lg font-bold text-zinc-950">
                Receba opções no WhatsApp
              </Heading>
              <Text className="mt-2 text-sm text-zinc-600">
                Nossa equipe responde direto no seu WhatsApp com veículos disponíveis no pátio e
                condições reais.
              </Text>
            </Card>

            <Card variant="outlined" className="border-zinc-200 bg-zinc-50 p-6">
              <Badge tone="danger" appearance="solid">
                Passo 3
              </Badge>
              <Heading level={3} className="mt-4 text-lg font-bold text-zinc-950">
                Visite a loja com tudo alinhado
              </Heading>
              <Text className="mt-2 text-sm text-zinc-600">
                Venha ao Centro de Franco da Rocha para conferir o seminovo pessoalmente e fechar
                negócio com tranquilidade.
              </Text>
            </Card>
          </Box>
        </Container>
      </Region>

      {/* Pre-qualification / Simulation */}
      <SimulationForm />

      {/* Reviews / Reputation */}
      <Region id="avaliacoes" aria-labelledby="avaliacoes-heading" className="bg-zinc-50 py-16">
        <Container>
          <Card variant="outlined" className="border-zinc-200 bg-white p-6 sm:p-10">
            <Box className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <Box>
                <Heading
                  id="avaliacoes-heading"
                  level={2}
                  className="text-2xl font-bold text-zinc-950"
                >
                  Quem compra na Biazini recomenda
                </Heading>
                <Text className="mt-1 text-sm text-zinc-600">
                  Nota média de 4,8 estrelas em cerca de 58 avaliações públicas de clientes da
                  região.
                </Text>
              </Box>
              <Badge tone="danger" appearance="soft" className="px-4 py-2 text-base font-extrabold">
                <StarIcon
                  className="mr-1.5 inline h-4 w-4 fill-red-600 text-red-600"
                  aria-hidden="true"
                />
                4,8 / 5,0
              </Badge>
            </Box>

            <Box className="mt-8 grid gap-4 md:grid-cols-3">
              <Card variant="filled" className="bg-zinc-50 p-5">
                <Text className="text-sm font-semibold text-zinc-950">
                  Atendimento cordial e ágil
                </Text>
                <Text className="mt-1.5 text-sm text-zinc-600">
                  Clientes destacam a rapidez para tirar dúvidas e conduzir a negociação sem
                  enrolação.
                </Text>
              </Card>
              <Card variant="filled" className="bg-zinc-50 p-5">
                <Text className="text-sm font-semibold text-zinc-950">Veículos bem conservados</Text>
                <Text className="mt-1.5 text-sm text-zinc-600">
                  Elogios recorrentes ao cuidado na seleção e na apresentação dos seminovos da loja.
                </Text>
              </Card>
              <Card variant="filled" className="bg-zinc-50 p-5">
                <Text className="text-sm font-semibold text-zinc-950">Clareza nas informações</Text>
                <Text className="mt-1.5 text-sm text-zinc-600">
                  Postura transparente durante todo o processo de compra, troca e financiamento.
                </Text>
              </Card>
            </Box>
          </Card>
        </Container>
      </Region>

      {/* FAQ (visible Q&A matching FAQPage JSON-LD) */}
      <Region id="duvidas" aria-labelledby="duvidas-heading" className="bg-white py-16">
        <Container>
          <Box className="max-w-2xl">
            <Badge tone="neutral" appearance="soft">
              <HelpCircleIcon className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
              Dúvidas frequentes
            </Badge>
            <Heading
              id="duvidas-heading"
              level={2}
              className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl"
            >
              Perguntas comuns antes de fechar negócio
            </Heading>
          </Box>

          <Box className="mt-8 grid gap-4 md:grid-cols-2">
            {FAQ_ITEMS.map((item) => (
              <Card
                key={item.question}
                variant="outlined"
                className="border-zinc-200 bg-zinc-50 p-6"
              >
                <Heading level={3} className="text-base font-bold text-zinc-950">
                  {item.question}
                </Heading>
                <Text className="mt-2 text-sm leading-relaxed text-zinc-600">{item.answer}</Text>
              </Card>
            ))}
          </Box>
        </Container>
      </Region>

      {/* Location and hours */}
      <Region
        id="localizacao"
        aria-labelledby="localizacao-heading"
        className="border-t border-zinc-200 bg-zinc-50 py-16"
      >
        <Container className="grid gap-8 md:grid-cols-2">
          <Box>
            <Heading
              id="localizacao-heading"
              level={2}
              className="text-2xl font-bold text-zinc-950"
            >
              Visite a Biazini Veículos em Franco da Rocha
            </Heading>
            <Text className="mt-2 text-sm text-zinc-600">
              Venha conhecer os veículos pessoalmente ou chame antes no WhatsApp para confirmar a
              disponibilidade no pátio.
            </Text>

            <DescriptionList className="mt-6 space-y-4 text-sm">
              <Box className="flex items-start gap-3">
                <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                <Box>
                  <DescriptionTerm className="font-semibold text-zinc-950">Endereço</DescriptionTerm>
                  <DescriptionDetails className="text-zinc-600">
                    Rua Doutor Hamilton Prado, 801 — Centro / Vila Irma, Franco da Rocha - SP
                  </DescriptionDetails>
                </Box>
              </Box>

              <Box className="flex items-start gap-3">
                <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                <Box>
                  <DescriptionTerm className="font-semibold text-zinc-950">
                    Horário de funcionamento
                  </DescriptionTerm>
                  <DescriptionDetails className="text-zinc-600">
                    Segunda a Sexta: 09:00 às 18:00 · Sábado: 09:00 às 14:00 · Domingo: Fechado
                  </DescriptionDetails>
                </Box>
              </Box>

              <Box className="flex items-start gap-3">
                <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                <Box>
                  <DescriptionTerm className="font-semibold text-zinc-950">Telefones</DescriptionTerm>
                  <DescriptionDetails className="text-zinc-600">
                    WhatsApp: (11) 94189-5523 · Fixo: (11) 4819-7611
                  </DescriptionDetails>
                </Box>
              </Box>
            </DescriptionList>

            <Box className="mt-6 flex flex-wrap gap-3">
              <ButtonLink
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="md"
                startIcon={<MapPinIcon className="h-4 w-4" aria-hidden="true" />}
              >
                Abrir no Google Maps
              </ButtonLink>
              <ButtonLink
                href={GENERAL_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                size="md"
                startIcon={<WhatsAppIcon className="h-4 w-4" aria-hidden="true" />}
              >
                Falar no WhatsApp
              </ButtonLink>
            </Box>
          </Box>

          <Card
            variant="outlined"
            className="flex flex-col justify-between border-zinc-200 bg-white p-6"
          >
            <Box>
              <Heading level={3} className="text-base font-bold text-zinc-950">
                Atendimento para Franco da Rocha e região
              </Heading>
              <Text className="mt-2 text-sm leading-relaxed text-zinc-600">
                Recebemos clientes de Franco da Rocha, Francisco Morato, Caieiras, Mairiporã e
                Grande São Paulo. Envie sua simulação pelo WhatsApp antes de sair de casa para
                agilizar seu atendimento.
              </Text>
            </Box>
            <Card variant="filled" className="mt-6 bg-zinc-50 p-4 text-xs text-zinc-600">
              <Text className="font-semibold text-zinc-900">Dados cadastrais</Text>
              <Text className="mt-1">
                Biazini Comércio de Veículos, Motos e Caminhões Limitada · CNPJ 44.539.985/0001-01
              </Text>
            </Card>
          </Card>
        </Container>
      </Region>
    </>
  );
}
