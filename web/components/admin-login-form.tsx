"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Lock } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Falha ao entrar.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erro de conexão ao tentar entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Region className="bg-zinc-50 py-16">
      <Container className="flex justify-center">
        <Card variant="elevated" className="w-full max-w-md border-zinc-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <Badge tone="danger" appearance="soft">
              <Lock className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
              Área restrita
            </Badge>
            <Heading level={1} className="mt-3 text-2xl font-bold text-zinc-950">
              Painel da Biazini Veículos
            </Heading>
            <Text className="mt-1 text-sm text-zinc-600">
              Acesse para cadastrar novos veículos ou atualizar status do estoque.
            </Text>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="E-mail"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@biaziniveiculos.com.br"
            />

            <Input
              label="Senha"
              type="password"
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

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Entrar no painel
            </Button>
          </form>
        </Card>
      </Container>
    </Region>
  );
}
