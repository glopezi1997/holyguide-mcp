#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fetch from "node-fetch";
import https from "https";
const BASE_URL = "https://holyguide.es";
// Agente HTTPS que ignora certificados autofirmados
const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
});
const cache = new Map();
const CACHE_TTL = 1000 * 60 * 5; // 5 minutos
async function fetchPage(url) {
    // Check cache first
    const cached = cache.get(url);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }
    try {
        const response = await fetch(url, {
            headers: {
                "User-Agent": "HolyGuide-MCP/1.0",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
            agent: httpsAgent,
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const html = await response.text();
        cache.set(url, { data: html, timestamp: Date.now() });
        return html;
    }
    catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Unknown error";
        throw new Error(`Error fetching ${url}: ${errorMsg}`);
    }
}
// Extrae texto limpio del HTML (sin tags)
function extractText(html) {
    return html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}
// Extrae todas las clases CSS mencionadas en el HTML
function extractCssClasses(html) {
    const classRegex = /class=["']([^"']+)["']/gi;
    const classes = new Set();
    let match;
    while ((match = classRegex.exec(html)) !== null) {
        match[1].split(/\s+/).forEach((cls) => {
            if (cls.startsWith("btn") || cls.startsWith("text-") || cls.startsWith("d-") ||
                cls.startsWith("flex") || cls.startsWith("justify") || cls.startsWith("align") ||
                cls.startsWith("p") || cls.startsWith("m") || cls.startsWith("gap") ||
                cls.startsWith("w-") || cls.startsWith("h-") || cls.startsWith("bg-") ||
                cls.includes("full") || cls.includes("block") || cls.includes("inline")) {
                classes.add(cls);
            }
        });
    }
    return [...classes].sort();
}
// Extrae código de ejemplo
function extractCodeBlocks(html) {
    const codeRegex = /<code[^>]*>([\s\S]*?)<\/code>/gi;
    const matches = [];
    let match;
    while ((match = codeRegex.exec(html)) !== null) {
        matches.push(match[1].replace(/<[^>]+>/g, "").trim());
    }
    return matches;
}
// Extrae contenido de pre tags también
function extractPreBlocks(html) {
    const preRegex = /<pre[^>]*>([\s\S]*?)<\/pre>/gi;
    const matches = [];
    let match;
    while ((match = preRegex.exec(html)) !== null) {
        const content = match[1].replace(/<[^>]+>/g, "").trim();
        if (content.length > 0) {
            matches.push(content);
        }
    }
    return matches;
}
// Extrae tablas y las convierte a markdown
function extractTables(html) {
    const tableRegex = /<table[^>]*>([\s\S]*?)<\/table>/gi;
    let result = "";
    let match;
    while ((match = tableRegex.exec(html)) !== null) {
        const tableHtml = match[1];
        // Extract headers
        const headerRegex = /<th[^>]*>([\s\S]*?)<\/th>/gi;
        const headers = [];
        let headerMatch;
        while ((headerMatch = headerRegex.exec(tableHtml)) !== null) {
            headers.push(extractText(headerMatch[1]));
        }
        if (headers.length > 0) {
            result += "| " + headers.join(" | ") + " |\n";
            result += "|" + headers.map(() => "---").join("|") + "|\n";
        }
        // Extract rows
        const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
        let rowMatch;
        while ((rowMatch = rowRegex.exec(tableHtml)) !== null) {
            const cellRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
            const cells = [];
            let cellMatch;
            while ((cellMatch = cellRegex.exec(rowMatch[1])) !== null) {
                cells.push(extractText(cellMatch[1]));
            }
            if (cells.length > 0) {
                result += "| " + cells.join(" | ") + " |\n";
            }
        }
        result += "\n";
    }
    return result;
}
async function getTypography() {
    try {
        const html = await fetchPage(`${BASE_URL}/tipografia/`);
        let result = "# HolyGuide - Tipografías\n\n";
        result += `Fuente: ${BASE_URL}/tipografia/\n\n`;
        const tables = extractTables(html);
        if (tables) {
            result += "## Clases de Tipografía\n\n" + tables;
        }
        const codeBlocks = extractCodeBlocks(html);
        if (codeBlocks.length > 0) {
            result += "## Ejemplos de uso\n\n";
            codeBlocks.slice(0, 10).forEach((code) => {
                if (code.length > 0 && code.length < 500) {
                    result += "```html\n" + code + "\n```\n\n";
                }
            });
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo tipografías\n\n${error instanceof Error ? error.message : "Unknown error"}\n\nVisita manualmente: ${BASE_URL}/tipografia/`;
    }
}
async function getSpacing() {
    try {
        const html = await fetchPage(`${BASE_URL}/espaciado/`);
        let result = "# HolyGuide - Espaciado\n\n";
        result += `Fuente: ${BASE_URL}/espaciado/\n\n`;
        const tables = extractTables(html);
        if (tables) {
            result += tables;
        }
        const codeBlocks = extractCodeBlocks(html);
        if (codeBlocks.length > 0) {
            result += "## Ejemplos de uso\n\n";
            codeBlocks.slice(0, 10).forEach((code) => {
                if (code.length > 0 && code.length < 500) {
                    result += "```html\n" + code + "\n```\n\n";
                }
            });
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo espaciado\n\n${error instanceof Error ? error.message : "Unknown error"}\n\nVisita manualmente: ${BASE_URL}/espaciado/`;
    }
}
async function getColors() {
    try {
        const html = await fetchPage(`${BASE_URL}/colores/`);
        let result = "# HolyGuide - Colores\n\n";
        result += `Fuente: ${BASE_URL}/colores/\n\n`;
        const tables = extractTables(html);
        if (tables) {
            result += tables;
        }
        const codeBlocks = extractCodeBlocks(html);
        if (codeBlocks.length > 0) {
            result += "## Ejemplos de uso\n\n";
            codeBlocks.slice(0, 10).forEach((code) => {
                if (code.length > 0 && code.length < 500) {
                    result += "```html\n" + code + "\n```\n\n";
                }
            });
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo colores\n\n${error instanceof Error ? error.message : "Unknown error"}\n\nVisita manualmente: ${BASE_URL}/colores/`;
    }
}
async function getFlexbox() {
    try {
        const html = await fetchPage(`${BASE_URL}/flexbox/`);
        let result = "# HolyGuide - Flexbox Helpers\n\n";
        result += `Fuente: ${BASE_URL}/flexbox/\n\n`;
        const tables = extractTables(html);
        if (tables) {
            result += tables;
        }
        const codeBlocks = extractCodeBlocks(html);
        if (codeBlocks.length > 0) {
            result += "## Ejemplos de uso\n\n";
            codeBlocks.slice(0, 10).forEach((code) => {
                if (code.length > 0 && code.length < 500) {
                    result += "```html\n" + code + "\n```\n\n";
                }
            });
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo flexbox\n\n${error instanceof Error ? error.message : "Unknown error"}\n\nVisita manualmente: ${BASE_URL}/flexbox/`;
    }
}
async function getButtons() {
    try {
        const html = await fetchPage(`${BASE_URL}/buttons/`);
        let result = "# HolyGuide - Buttons\n\n";
        result += `Fuente: ${BASE_URL}/buttons/\n\n`;
        // Extraer todas las clases de botones encontradas
        const cssClasses = extractCssClasses(html);
        const btnClasses = cssClasses.filter(c => c.startsWith("btn"));
        if (btnClasses.length > 0) {
            result += "## Clases de botones disponibles\n\n";
            result += btnClasses.map(c => `- \`.${c}\``).join("\n") + "\n\n";
        }
        const tables = extractTables(html);
        if (tables) {
            result += "## Variantes de botones\n\n" + tables;
        }
        const codeBlocks = extractCodeBlocks(html);
        const preBlocks = extractPreBlocks(html);
        const allBlocks = [...codeBlocks, ...preBlocks];
        if (allBlocks.length > 0) {
            result += "## Ejemplos de uso\n\n";
            allBlocks.forEach((code) => {
                if (code.length > 0 && code.length < 1000) {
                    result += "```html\n" + code + "\n```\n\n";
                }
            });
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo buttons\n\n${error instanceof Error ? error.message : "Unknown error"}\n\nVisita manualmente: ${BASE_URL}/buttons/`;
    }
}
async function getComponents() {
    try {
        const html = await fetchPage(`${BASE_URL}/components/`);
        let result = "# HolyGuide - Componentes\n\n";
        result += `Fuente: ${BASE_URL}/components/\n\n`;
        const linkRegex = /<a[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/gi;
        const components = [];
        let match;
        while ((match = linkRegex.exec(html)) !== null) {
            const href = match[1];
            const text = match[2].trim();
            if (href.includes(BASE_URL) || href.startsWith("/")) {
                components.push(`- [${text}](${href.startsWith("/") ? BASE_URL + href : href})`);
            }
        }
        if (components.length > 0) {
            result += "## Componentes disponibles\n\n";
            result += [...new Set(components)].join("\n") + "\n";
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo componentes\n\n${error instanceof Error ? error.message : "Unknown error"}\n\nVisita manualmente: ${BASE_URL}/components/`;
    }
}
async function getTemplates() {
    try {
        const html = await fetchPage(`${BASE_URL}/`);
        let result = "# HolyGuide - Templates\n\n";
        result += `Fuente: ${BASE_URL}/\n\n`;
        const linkRegex = /<a[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/gi;
        const templates = [];
        let match;
        while ((match = linkRegex.exec(html)) !== null) {
            const href = match[1];
            const text = match[2].trim();
            if ((href.includes(BASE_URL) || href.startsWith("/")) && text.length > 0) {
                templates.push(`- [${text}](${href.startsWith("/") ? BASE_URL + href : href})`);
            }
        }
        if (templates.length > 0) {
            result += "## Templates disponibles\n\n";
            result += [...new Set(templates)].slice(0, 50).join("\n") + "\n";
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo templates\n\n${error instanceof Error ? error.message : "Unknown error"}\n\nVisita manualmente: ${BASE_URL}/`;
    }
}
async function getPage(path) {
    try {
        const url = path.startsWith("http") ? path : `${BASE_URL}${path.startsWith("/") ? path : "/" + path}`;
        const html = await fetchPage(url);
        let result = `# HolyGuide - ${path}\n\n`;
        result += `Fuente: ${url}\n\n`;
        const tables = extractTables(html);
        if (tables) {
            result += "## Documentación\n\n" + tables;
        }
        const codeBlocks = extractCodeBlocks(html);
        if (codeBlocks.length > 0) {
            result += "## Ejemplos de código\n\n";
            codeBlocks.forEach((code) => {
                if (code.length > 0 && code.length < 1500) {
                    result += "```html\n" + code + "\n```\n\n";
                }
            });
        }
        if (!tables && codeBlocks.length === 0) {
            const mainContent = extractText(html);
            result += mainContent.substring(0, 3000) + "...";
        }
        return result;
    }
    catch (error) {
        return `# Error obteniendo página\n\n${error instanceof Error ? error.message : "Unknown error"}`;
    }
}
async function searchHolyGuide(query) {
    const queryLower = query.toLowerCase();
    const searchMap = {
        typography: getTypography,
        tipografia: getTypography,
        font: getTypography,
        fuente: getTypography,
        spacing: getSpacing,
        espaciado: getSpacing,
        padding: getSpacing,
        margin: getSpacing,
        color: getColors,
        colores: getColors,
        flexbox: getFlexbox,
        flex: getFlexbox,
        display: getFlexbox,
        button: getButtons,
        boton: getButtons,
        btn: getButtons,
        component: getComponents,
        componente: getComponents,
        template: getTemplates,
        plantilla: getTemplates,
    };
    const matchedSections = new Set();
    for (const [keyword, getter] of Object.entries(searchMap)) {
        if (queryLower.includes(keyword)) {
            matchedSections.add(getter);
        }
    }
    if (matchedSections.size === 0) {
        const [typography, spacing, colors, flexbox, buttons] = await Promise.all([
            getTypography(),
            getSpacing(),
            getColors(),
            getFlexbox(),
            getButtons(),
        ]);
        return [typography, spacing, colors, flexbox, buttons].join("\n\n---\n\n");
    }
    const sectionResults = await Promise.all([...matchedSections].map((fn) => fn()));
    return sectionResults.join("\n\n---\n\n");
}
// Create server
const server = new McpServer({
    name: "holyguide-mcp",
    version: "1.0.0",
});
// Register tools
server.tool("get_typography", "Obtiene la documentación de tipografías del Design System HolyGuide de Massimo Dutti", {}, async () => {
    const content = await getTypography();
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_spacing", "Obtiene la documentación de espaciado (paddings, margins) del Design System HolyGuide", {}, async () => {
    const content = await getSpacing();
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_colors", "Obtiene la documentación de colores del Design System HolyGuide", {}, async () => {
    const content = await getColors();
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_flexbox", "Obtiene los helpers de flexbox del Design System HolyGuide", {}, async () => {
    const content = await getFlexbox();
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_buttons", "Obtiene la documentación de botones del Design System HolyGuide", {}, async () => {
    const content = await getButtons();
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_components", "Obtiene la lista de componentes disponibles en HolyGuide", {}, async () => {
    const content = await getComponents();
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_templates", "Obtiene la lista de templates/plantillas disponibles en HolyGuide", {}, async () => {
    const content = await getTemplates();
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_page", "Obtiene el contenido de una página específica de HolyGuide", {
    path: z.string().describe("Ruta de la página (ej: '/buttons/', '/forms/', 'pdp1')"),
}, async ({ path }) => {
    const content = await getPage(path);
    return { content: [{ type: "text", text: content }] };
});
server.tool("search_holyguide", "Busca información específica en el Design System HolyGuide", {
    query: z.string().describe("Término de búsqueda (ej: 'padding responsive', 'typography', 'button component')"),
}, async ({ query }) => {
    const content = await searchHolyGuide(query);
    return { content: [{ type: "text", text: content }] };
});
server.tool("get_all_foundations", "Obtiene toda la documentación de foundations (tipografía, espaciado, colores, flexbox)", {}, async () => {
    const [typography, spacing, colors, flexbox] = await Promise.all([
        getTypography(),
        getSpacing(),
        getColors(),
        getFlexbox(),
    ]);
    const content = [typography, spacing, colors, flexbox].join("\n\n---\n\n");
    return { content: [{ type: "text", text: content }] };
});
// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("HolyGuide MCP Server running on stdio");
}
main().catch(console.error);
