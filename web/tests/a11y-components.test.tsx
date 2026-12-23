import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { AmetistaProvider } from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import { CatalogBrowser } from "@/components/catalog-browser";
import { SimulationForm } from "@/components/simulation-form";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { VehicleStatusControl } from "@/components/vehicle-status-control";
import { SEED_VEHICLES } from "@/data/seed-vehicles";

function renderWithAmetista(ui: React.ReactElement) {
  return render(<AmetistaProvider skin="rubi">{ui}</AmetistaProvider>);
}

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      // jsdom does not compute color contrast reliably without layout CSS
      "color-contrast": { enabled: false },
    },
  });
  expect(results.violations).toEqual([]);
}

describe("component accessibility and interactive UI tests", () => {
  it("renders BrandBadge without accessibility violations", async () => {
    const { container } = renderWithAmetista(<BrandBadge brand="Hyundai" size="md" />);
    expect(container.querySelector("svg")).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("renders VehicleStatusControl with clear active status and fires onChange", async () => {
    const handleChange = vi.fn();
    const { container } = renderWithAmetista(
      <VehicleStatusControl status="disponivel" onChange={handleChange} />
    );

    expect(screen.getByText(/Atual: Disponível/i)).toBeInTheDocument();
    const reservedBtn = screen.getByRole("button", { name: /Reservado/i });
    fireEvent.click(reservedBtn);
    expect(handleChange).toHaveBeenCalledWith("reservado");
    await expectNoAxeViolations(container);
  });

  it("navigates multi-photo VehicleGallery without accessibility violations", async () => {
    const { container } = renderWithAmetista(
      <VehicleGallery
        images={["/vehicles/hyundai-hb20-2021.jpg", "/vehicles/fiat-argo-2022.jpg"]}
        brand="Hyundai"
        model="HB20"
        year="2021/2021"
      />
    );

    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Próxima foto/i }));
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("renders SimulationForm and CatalogBrowser cleanly with zero axe violations", async () => {
    const sim = renderWithAmetista(<SimulationForm />);
    await expectNoAxeViolations(sim.container);

    const catalog = renderWithAmetista(<CatalogBrowser vehicles={SEED_VEHICLES.slice(0, 3)} />);
    expect(screen.getByText(/3 veículos encontrados/i)).toBeInTheDocument();
    await expectNoAxeViolations(catalog.container);
  });
});
