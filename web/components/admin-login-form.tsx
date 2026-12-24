"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  Badge,
  Box,
  Button,
  ButtonLink,
  Card,
  CheckCircleIcon,
  Container,
  Form,
  Heading,
  Img,
  Input,
  List,
  ListItem,
  LockIcon,
  Region,
  ShieldCheckIcon,
  Text,
} from "@opalacorp/ametista";

import type { UserRole } from "@/lib/types";

export function AdminLoginForm({ portal = "admin" }: { portal?: "admin" | "vendedor" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSellerPortal = portal === "vendedor";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const submittedEmail = String(formData.get("email") ?? email).trim();
    const submittedPassword = String(formData.get("password") ?? password);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: submittedEmail, password: submittedPassword }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Falha ao entrar.");
        return;
      }

      const data = (await response.json()) as { role?: UserRole };
      const targetPath = data.role === "admin" && !isSellerPortal ? "/admin" : "/vendedor";
      router.push(targetPath);
      router.refresh();
    } catch {
      setError("Erro de conexão ao tentar entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Region className="flex flex-1 items-center bg-zinc-50 py-12 lg:py-16">
      <Container className="flex justify-center">
        <Card
          variant="elevated"
          className="grid w-full max-w-4xl overflow-hidden border border-zinc-200 bg-white lg:grid-cols-12"
        >
          {/* Left brand panel */}
          <Box className="flex flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-8 text-white lg:col-span-5">
            <Box>
              <Box className="mb-6 flex justify-center rounded-xl bg-black p-4">
                <Img
                  src="/logo.jpeg"
                  alt="Biazini Veículos — Logo oficial"
                  width={220}
                  height={110}
                  fit="contain"
                  className="h-20 w-auto"
                />
              </Box>
              <Badge tone="danger" appearance="soft">
                <LockIcon className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
                {isSellerPortal ? "Balcão de vendas" : "Gestão de estoque"}
              </Badge>
              <Heading level={2} className="mt-4 text-xl font-bold text-white">
                {isSellerPortal
                  ? "Atendimento ágil ao cliente direto do balcão"
                  : "Controle rápido pelo celular ou computador"}
              </Heading>
              <List className="mt-4 space-y-2.5">
                <ListItem className="flex items-start gap-2">
                  <CheckCircleIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                  <Text className="text-xs text-zinc-300">
                    Cadastre veículos em menos de 2 minutos
                  </Text>
                </ListItem>
                <ListItem className="flex items-start gap-2">
                  <CheckCircleIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                  <Text className="text-xs text-zinc-300">
                    Marque como reservado ou vendido em 1 clique
                  </Text>
                </ListItem>
                <ListItem className="flex items-start gap-2">
                  <ShieldCheckIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                  <Text className="text-xs text-zinc-300">
                    Acesso protegido com sessão criptografada
                  </Text>
                </ListItem>
              </List>
            </Box>

            <Box className="mt-8 border-t border-zinc-800 pt-4">
              <Text className="text-[11px] text-zinc-400">
                Rua Doutor Hamilton Prado, 801 · Franco da Rocha, SP
              </Text>
            </Box>
          </Box>

          {/* Right login form */}
          <Box className="flex flex-col justify-center p-8 lg:col-span-7 lg:p-10">
            <Box className="mb-6">
              <Heading level={1} className="text-2xl font-extrabold tracking-tight text-zinc-950">
                {isSellerPortal ? "Entrar no balcão" : "Entrar no painel"}
              </Heading>
              <Text className="mt-1 text-sm text-zinc-500">
                {isSellerPortal
                  ? "Informe seu acesso de vendedor para consultar o pátio, simular parcelas e reservar veículos."
                  : "Informe suas credenciais de administrador ou vendedor para acessar o sistema da Biazini Veículos."}
              </Text>
            </Box>

            <Form onSubmit={handleSubmit} spacing="md">
              <Input
                label="E-mail"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={
                  isSellerPortal
                    ? "vendedor@biaziniveiculos.com.br"
                    : "admin@biaziniveiculos.com.br"
                }
              />

              <Input
                label="Senha"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Digite sua senha"
              />

              {error && (
                <Text role="alert" className="text-sm font-medium text-red-600">
                  {error}
                </Text>
              )}

              <Box className="pt-2">
                <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                  Entrar no painel
                </Button>
              </Box>
            </Form>

            <Box className="mt-6 flex justify-center border-t border-zinc-100 pt-5">
              <ButtonLink
                href="/"
                variant="tertiary"
                size="sm"
                startIcon={<ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />}
              >
                Voltar para o site público
              </ButtonLink>
            </Box>
          </Box>
        </Card>
      </Container>
    </Region>
  );
}
