import tailwindcss from "@tailwindcss/vite";
import { defineMain } from "@storybook/nextjs-vite/node";

/**
 * The design system, browsable: The broker's app base parts (src/ui) and the Autopilot's own parts (src/features).
 * The app builds Tailwind through Turbopack; Storybook builds with Vite, so it adds Tailwind's Vite plugin.
 */
export default defineMain({
  framework: "@storybook/nextjs-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs"],
  storySorts: [{ order: ["Read me", "Screens", "Foundations", "Atoms", "Molecules", "Organisms", "Templates"] }],
  staticDirs: ["../public"],
  viteFinal: async (config) => {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
});
