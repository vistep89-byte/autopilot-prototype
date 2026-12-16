import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/nextjs-vite";
import "../src/app/globals.css";
import "./storybook.css";
import { DocsPage } from "./DocsPage";
import { AppProvider } from "../src/sim/store";

export default definePreview({
  addons: [addonDocs()],
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    nextjs: { appDirectory: true },
    docs: { page: DocsPage },
    backgrounds: { options: { light: { name: "App", value: "#ffffff" }, sunken: { name: "Sunken", value: "#f6f6f6" } } },
  },
  decorators: [
    /* The store the prototype runs on, so parts that read it (TabBar, CoachMark) work as in the app. */
    (Story) => (
      <AppProvider>
        <Story />
      </AppProvider>
    ),
    /* Content width of a 390-pt phone; `frame` gives a story the whole phone (sheets, templates); `bare` gives it the canvas. */
    (Story, { parameters }) =>
      parameters.bare ? (
        <Story />
      ) : parameters.frame ? (
        <div className="antialiased" style={{ width: 390, height: 844, position: "relative", overflow: "hidden", transform: "translateZ(0)" }}>
          <Story />
        </div>
      ) : (
        <div className="antialiased" style={{ width: 358 }}>
          <Story />
        </div>
      ),
  ],
});
