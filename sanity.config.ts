"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { CogIcon } from "@sanity/icons/Cog";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemas";

export default defineConfig({
  basePath: "/studio",
  title: "Pommies",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Settings is a singleton: no "new" button for it.
    templates: (templates) => templates.filter((t) => t.schemaType !== "settings"),
  },
  document: {
    // menuCategorie comes from onesix; settings is a singleton. Neither can be created, duplicated or deleted by hand.
    actions: (actions, { schemaType }) =>
      ["settings", "menuCategorie"].includes(schemaType)
        ? actions.filter((a) => a.action === "publish" || a.action === "discardChanges" || a.action === "restore")
        : actions,
    newDocumentOptions: (items) => items.filter((i) => !["settings", "menuCategorie"].includes(i.templateId)),
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Pommies")
          .items([
            S.listItem()
              .title("Website: teksten, foto's en tijden")
              .icon(CogIcon)
              .child(S.document().schemaType("settings").documentId("settings").title("Instellingen")),
            S.divider(),
            S.documentTypeListItem("actie").title("Mededelingen en acties"),
            S.documentTypeListItem("vacature").title("Vacatures"),
            S.documentTypeListItem("tv")
              .title("Tv's")
              .child(S.documentTypeList("tv").title("Tv's").defaultOrdering([{ field: "nummer", direction: "asc" }])),
            S.divider(),
            S.documentTypeListItem("menuCategorie").title("Menu (uit onesix, alleen lezen)"),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
