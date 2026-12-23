import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { SEED_VEHICLES } from "@/data/seed-vehicles";

const sample = SEED_VEHICLES[0];

const meta: Meta<typeof VehicleGallery> = {
  title: "Biazini/VehicleGallery",
  component: VehicleGallery,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof VehicleGallery>;

export const SinglePhoto: Story = {
  args: {
    images: sample.images,
    brand: sample.brand,
    model: sample.model,
    year: sample.year,
  },
};

export const MultiPhoto: Story = {
  args: {
    images: [
      sample.images[0],
      SEED_VEHICLES[1].images[0],
      SEED_VEHICLES[2].images[0],
    ],
    brand: sample.brand,
    model: sample.model,
    year: sample.year,
  },
};

export const Compact: Story = {
  args: {
    images: [sample.images[0], SEED_VEHICLES[1].images[0]],
    brand: sample.brand,
    model: sample.model,
    year: sample.year,
    compact: true,
  },
};
