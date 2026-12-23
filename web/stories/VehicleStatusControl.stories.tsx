import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { VehicleStatusControl } from "@/components/vehicle-status-control";
import type { VehicleStatus } from "@/lib/types";

const meta: Meta<typeof VehicleStatusControl> = {
  title: "Biazini/VehicleStatusControl",
  component: VehicleStatusControl,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof VehicleStatusControl>;

function InteractiveControl({ initialStatus }: { initialStatus: VehicleStatus }) {
  const [status, setStatus] = useState<VehicleStatus>(initialStatus);
  return <VehicleStatusControl status={status} onChange={setStatus} />;
}

export const Disponivel: Story = {
  render: () => <InteractiveControl initialStatus="disponivel" />,
};

export const Reservado: Story = {
  render: () => <InteractiveControl initialStatus="reservado" />,
};

export const VendidoDisabled: Story = {
  args: {
    status: "vendido",
    disabled: true,
    onChange: () => {},
  },
};
