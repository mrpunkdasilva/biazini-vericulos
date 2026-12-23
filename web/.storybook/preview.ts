import React from "react";
import type { Preview } from "@storybook/nextjs-vite";
import { AmetistaProvider } from "@opalacorp/ametista";
import "../app/globals.css";

const preview: Preview = {
  decorators: [
    (Story) =>
      React.createElement(
        AmetistaProvider,
        { skin: "rubi" },
        React.createElement(Story)
      ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
  },
};

export default preview;
