import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SimulationForm } from "@/components/simulation-form";

const meta: Meta<typeof SimulationForm> = {
  title: "Biazini/SimulationForm",
  component: SimulationForm,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SimulationForm>;

export const Default: Story = {};
