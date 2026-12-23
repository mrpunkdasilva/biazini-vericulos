import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CatalogBrowser } from "@/components/catalog-browser";
import { SEED_VEHICLES } from "@/data/seed-vehicles";

const meta: Meta<typeof CatalogBrowser> = {
  title: "Biazini/CatalogBrowser",
  component: CatalogBrowser,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CatalogBrowser>;

export const SeedCatalog: Story = {
  args: {
    vehicles: SEED_VEHICLES,
  },
};
