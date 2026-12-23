import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BrandBadge } from "@/components/brand-badge";

const meta: Meta<typeof BrandBadge> = {
  title: "Biazini/BrandBadge",
  component: BrandBadge,
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof BrandBadge>;

export const Hyundai: Story = {
  args: { brand: "Hyundai", size: "md" },
};

export const Fiat: Story = {
  args: { brand: "Fiat", size: "md" },
};

export const Ford: Story = {
  args: { brand: "Ford", size: "md" },
};

export const Renault: Story = {
  args: { brand: "Renault", size: "md" },
};

export const FallbackBrand: Story = {
  args: { brand: "Honda", size: "lg" },
};
