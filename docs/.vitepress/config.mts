import { defineConfig } from "vitepress";

export default defineConfig({
    title: "liqueur",
    description: "A command framework for WhatsApp bots built on Baileys, inspired by Sapphire.",
    cleanUrls: true,
    sitemap: { hostname: "https://liqueur.kakushin.dev" },
    lastUpdated: true,
    head: [["meta", { name: "theme-color", content: "#dc143c" }]],
    themeConfig: {
        nav: [
            { text: "Guide", link: "/guide/getting-started" },
            { text: "Reference", link: "/reference/client-options" },
            {
                text: "v2.0.0",
                items: [
                    { text: "Changelog", link: "https://github.com/kakushindev/liqueur/blob/main/CHANGELOG.md" },
                    { text: "Migrating from v1", link: "/guide/migrating-to-v2" }
                ]
            }
        ],
        sidebar: [
            {
                text: "Introduction",
                items: [
                    { text: "What is liqueur?", link: "/guide/what-is-liqueur" },
                    { text: "Getting started", link: "/guide/getting-started" },
                    { text: "Configuration", link: "/guide/configuration" }
                ]
            },
            {
                text: "Essentials",
                items: [
                    { text: "Commands", link: "/guide/commands" },
                    { text: "Arguments", link: "/guide/arguments" },
                    { text: "Listeners", link: "/guide/listeners" },
                    { text: "Preconditions", link: "/guide/preconditions" },
                    { text: "Connection and auth", link: "/guide/connection" }
                ]
            },
            {
                text: "Reference",
                items: [
                    { text: "Client options", link: "/reference/client-options" },
                    { text: "Events", link: "/reference/events" }
                ]
            },
            {
                text: "Upgrading",
                items: [{ text: "Migrating to v2", link: "/guide/migrating-to-v2" }]
            }
        ],
        socialLinks: [
            { icon: "github", link: "https://github.com/kakushindev/liqueur" },
            { icon: "npm", link: "https://www.npmjs.com/package/liqueur" }
        ],
        editLink: {
            pattern: "https://github.com/kakushindev/liqueur/edit/main/docs/:path"
        },
        search: { provider: "local" },
        footer: {
            message: "Released under the AGPL-3.0 License.",
            copyright: "Copyright © Kakushin Devs"
        }
    }
});
