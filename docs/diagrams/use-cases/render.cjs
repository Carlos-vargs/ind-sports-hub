/** Render the documented Mermaid sources with a local UML actor icon and A4 framing. */
const fs = require('node:fs');
const path = require('node:path');
const directory = __dirname;
const argument = (name) => {
    const index = process.argv.indexOf(name);
    return index < 0 ? undefined : process.argv[index + 1];
};
const { chromium } = require(argument('--playwright-module') || 'playwright');
const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'manifest.json'), 'utf8'));
const iconPack = JSON.parse(fs.readFileSync(path.join(directory, 'actor-icon.json'), 'utf8'));


// Verify the sources against the documented matrix before generating any images.
const matrix = fs.readFileSync(path.join(directory, '../../CASOS_DE_USO_Y_ACCESOS.md'), 'utf8');
const rows = [...matrix.matchAll(/^\| (UC\d+) \|.*? \| ([A-Z, ]+) \|$/gm)];
if (rows.length !== 34 || manifest.pages.length !== 19) throw new Error('Expected 34 cases and 19 plates');
const grants = new Map(rows.map((row) => [row[1], row[2].split(', ')]));
const sourceRoles = new Map();
for (const entry of manifest.pages) {
    const source = fs.readFileSync(path.join(directory, `${entry.file}.mmd`), 'utf8');
    const cases = [...source.matchAll(/^\s+(UC\d+)\(\[/gm)].map((match) => match[1]);
    const links = [...source.matchAll(/^\s+(ADM|ENC|MOD|FIN|PLA|COD) --- (UC\d+)$/gm)];
    if (new Set(cases).size !== cases.length) throw new Error(`Repeated case: ${entry.file}`);
    if (source.includes('-->') || source.includes('~~~')) throw new Error(`Non-UML association: ${entry.file}`);
    for (const link of links) {
        if (!cases.includes(link[2]) || !grants.get(link[2])?.includes(link[1])) throw new Error(`Unauthorized link: ${entry.file}`);
    }
    if (entry.role !== 'general') {
        if (links.length !== cases.length || links.some((link) => link[1] !== entry.role)) throw new Error(`Role association mismatch: ${entry.file}`);
        const collected = sourceRoles.get(entry.role) || [];
        sourceRoles.set(entry.role, [...collected, ...cases]);
    } else {
        const expected = ['UC01','UC05','UC10','UC14','UC16','UC19','UC25','UC28','UC30'];
        if (cases.join(',') !== expected.join(',')) throw new Error('Overview cases differ');
        if (links.length !== cases.reduce((count, code) => count + grants.get(code).length, 0)) throw new Error('Missing overview association');
    }
}
for (const [role, cases] of sourceRoles) {
    const expected = rows.filter((row) => row[2].split(', ').includes(role)).map((row) => row[1]);
    if (cases.length !== new Set(cases).size || [...cases].sort().join(',') !== expected.sort().join(',')) throw new Error(`Missing or repeated role case: ${role}`);
}
console.log('Matrix validated: 34 cases, six roles and 19 plates');

// PNG physical resolution makes A4 size portable to Word and printing tools.
function setPngResolution(filename) {
    const png = fs.readFileSync(filename);
    const chunk = Buffer.alloc(21);
    chunk.writeUInt32BE(9, 0); chunk.write('pHYs', 4);
    chunk.writeUInt32BE(Math.round(300 / 0.0254), 8);
    chunk.writeUInt32BE(Math.round(300 / 0.0254), 12); chunk[16] = 1;
    let crc = 0xffffffff;
    for (const byte of chunk.subarray(4, 17)) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    chunk.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 17);
    fs.writeFileSync(filename, Buffer.concat([png.subarray(0, 33), chunk, png.subarray(33)]));
}

(async () => {
    const browser = await chromium.launch({
        headless: true,
        ...(argument('--browser-channel') ? { channel: argument('--browser-channel') } : {}),
    });
    try {
        const context = await browser.newContext({ deviceScaleFactor: 300 / 96 });
        const page = await context.newPage();
        await page.setContent('<!doctype html><html><body style="margin:0"></body></html>');
        await page.evaluate(async ({ version, icons }) => {
            const { default: mermaid } = await import(`https://cdn.jsdelivr.net/npm/mermaid@${version}/dist/mermaid.esm.min.mjs`);
            mermaid.registerIconPacks([{ name: 'ind', icons }]);
            mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', htmlLabels: false });
            window.umlMermaid = mermaid;
        }, { version: manifest.mermaidVersion, icons: iconPack });
        const outputs = [];
        for (const entry of manifest.pages) {
            const source = fs.readFileSync(path.join(directory, `${entry.file}.mmd`), 'utf8');
            const output = await page.evaluate(async ({ source, entry, iconBody }) => {
                const NS = 'http://www.w3.org/2000/svg';
                await window.umlMermaid.parse(source);
                const { svg } = await window.umlMermaid.render(`uml-${entry.file}`, source);
                const holder = document.createElement('div');
                holder.innerHTML = svg;
                document.body.appendChild(holder);
                const inner = holder.querySelector('svg');
                // Mermaid's stadium notation is exported as a true UML ellipse.
                // Each association approaches the use case at its horizontal centre.
                for (const node of inner.querySelectorAll('.node')) {
                    if (!/flowchart-UC\d+-/.test(node.id)) continue;
                    const shape = node.querySelector('.basic.label-container');
                    if (!shape) throw new Error(`Missing use-case shape: ${entry.file}: ${node.id}`);
                    const { x, y, width, height } = shape.getBBox();
                    const ellipse = document.createElementNS(NS, 'ellipse');
                    ellipse.setAttribute('class', shape.getAttribute('class') || 'basic');
                    ellipse.setAttribute('cx', x + width / 2);
                    ellipse.setAttribute('cy', y + height / 2);
                    ellipse.setAttribute('rx', width / 2);
                    ellipse.setAttribute('ry', height / 2);
                    ellipse.setAttribute('style', 'fill:#ffffff;stroke:#000000;stroke-width:1px');
                    shape.replaceWith(ellipse);
                }
                for (const foreign of inner.querySelectorAll('foreignObject')) {
                    const box = foreign.getBoundingClientRect();
                    const range = document.createRange();
                    const lines = new Map();
                    const walker = document.createTreeWalker(foreign, NodeFilter.SHOW_TEXT);
                    while (walker.nextNode()) {
                        const node = walker.currentNode;
                        for (let index = 0; index < node.textContent.length; index++) {
                            range.setStart(node, index); range.setEnd(node, index + 1);
                            const rect = range.getBoundingClientRect();
                            if (!rect.height) continue;
                            const key = Math.round(rect.top);
                            if (!lines.has(key)) lines.set(key, { text: '', top: rect.top - box.top });
                            lines.get(key).text += node.textContent[index];
                        }
                    }
                    const width = Number(foreign.getAttribute('width'));
                    const label = document.createElementNS(NS, 'text');
                    label.setAttribute('font-family', 'Arial, sans-serif');
                    label.setAttribute('font-size', '16');
                    label.setAttribute('fill', 'black');
                    label.setAttribute('text-anchor', 'middle');
                    for (const line of lines.values()) {
                        const span = document.createElementNS(NS, 'tspan');
                        span.setAttribute('x', width / 2);
                        span.setAttribute('y', line.top + 16);
                        span.textContent = line.text;
                        label.append(span);
                    }
                    foreign.replaceWith(label);
                }
                if (inner.querySelector('[marker-end], [marker-start]')) throw new Error(`Directional association: ${entry.file}`);
                if (inner.querySelector('foreignObject, image, script')) throw new Error(`Nonportable SVG element: ${entry.file}`);
                const actors = [...inner.querySelectorAll('g.icon-shape')];
                const cases = [...inner.querySelectorAll('.node')];
                const svgLabel = (container, lines, startY) => {
                    const text = document.createElementNS(NS, 'text');
                    text.setAttribute('font-family', 'Arial, sans-serif');
                    text.setAttribute('font-size', '16'); text.setAttribute('fill', 'black');
                    text.setAttribute('text-anchor', 'middle');
                    lines.forEach((line, index) => {
                        const span = document.createElementNS(NS, 'tspan');
                        span.setAttribute('x', '0'); span.setAttribute('y', startY + index * 18);
                        span.textContent = line; text.append(span);
                    });
                    container.append(text);
                    return text;
                };
                const wrap = (text) => {
                    const lines = []; let line = '';
                    for (const word of text.split(/\s+/)) {
                        if (line && (line + ' ' + word).length > 24) { lines.push(line); line = word; }
                        else line += (line ? ' ' : '') + word;
                    }
                    if (line) lines.push(line); return lines;
                };
                for (const actor of actors) {
                    const code = /(ADM|ENC|MOD|FIN|PLA|COD)-/.exec(actor.id)[1];
                    const label = new RegExp(`${code}@\\{[^\\n]*label: "([^"]+)"`).exec(source)[1];
                    actor.replaceChildren(); actor.setAttribute('class', 'uml-actor');
                    const figure = document.createElementNS(NS, 'g');
                    figure.setAttribute('transform', 'translate(-24,-32)');
                    figure.innerHTML = iconBody; figure.setAttribute("color", "black");
                    actor.append(figure);
                    svgLabel(actor, label.split('<br/>'), 54);
                }
                for (const node of cases) {
                    const code = /UC\d+/.exec(node.id)[0];
                    const name = new RegExp(`${code}\\(\\["${code}<br/>([^"\\n]+)"`).exec(source)[1];
                    node.querySelector('.label')?.remove();
                    const lines = [code, ...wrap(name)];
                    const text = svgLabel(node, lines, -(lines.length - 1) * 9 + 6);
                    const ellipse = node.querySelector('ellipse');
                    ellipse.setAttribute('ry', lines.length * 10 + 12);
                    // Verify each line stays inside the ellipse, including its corners.
                    for (const span of text.children) {
                        const box = span.getBBox();
                        const y = Math.max(Math.abs(box.y), Math.abs(box.y + box.height));
                        const ry = Number(ellipse.getAttribute('ry'));
                        const needed = (box.width / 2 + 4) / Math.sqrt(1 - (y / ry) ** 2);
                        ellipse.setAttribute('rx', Math.max(Number(ellipse.getAttribute('rx')), needed));
                    }
                }
                for (const text of inner.querySelectorAll('.cluster-label text')) text.setAttribute('font-family', 'Arial, sans-serif');
                const mapPoint = (element, x, y) => {
                    const point = inner.createSVGPoint(); point.x = x; point.y = y;
                    return point.matrixTransform(element.getScreenCTM()).matrixTransform(inner.getScreenCTM().inverse());
                };
                const cluster = inner.querySelector('.cluster');
                const boundary = document.createElementNS(NS, 'rect');
                boundary.setAttribute('fill', 'white'); boundary.setAttribute('stroke', 'black');
                boundary.setAttribute('stroke-width', '1.5');
                cluster.replaceChildren(boundary);
                let titleX;
                if (entry.orientation === 'landscape') {
                    // A compact three-column overview avoids shrinking the six actors on A4.
                    actors.forEach((node, index) => node.setAttribute('transform', `translate(${index < 3 ? 92 : 988}, ${112 + (index % 3) * 218})`));
                    cases.forEach((node, index) => node.setAttribute('transform', `translate(540, ${92 + index * 74})`));
                    boundary.setAttribute('x', '300'); boundary.setAttribute('y', '10');
                    boundary.setAttribute('width', '480'); boundary.setAttribute('height', '728');
                    titleX = 540;
                    inner.setAttribute('viewBox', '0 0 1080 758');
                } else {
                    const radius = Math.max(...cases.map((node) => Number(node.querySelector('ellipse').getAttribute('rx'))));
                    const x = 210 + radius;
                    let bottom = 50;
                    cases.forEach((node) => {
                        const ry = Number(node.querySelector('ellipse').getAttribute('ry'));
                        node.setAttribute('transform', `translate(${x}, ${bottom + ry})`);
                        bottom += ry * 2 + 12;
                    });
                    actors[0].setAttribute('transform', `translate(64, ${bottom / 2})`);
                    const right = x + radius + 28;
                    boundary.setAttribute('x', '160'); boundary.setAttribute('y', '10');
                    boundary.setAttribute('width', right - 160); boundary.setAttribute('height', bottom + 6);
                    titleX = (160 + right) / 2;
                    inner.setAttribute('viewBox', `0 0 ${right + 20} ${bottom + 36}`);
                }
                const systemTitle = document.createElementNS(NS, 'text');
                systemTitle.setAttribute('x', titleX); systemTitle.setAttribute('y', '32');
                systemTitle.setAttribute('text-anchor', 'middle'); systemTitle.setAttribute('font-size', '16');
                systemTitle.setAttribute('font-family', 'Arial, sans-serif');
                systemTitle.setAttribute('fill', 'black'); systemTitle.textContent = 'Sistema IND';
                cluster.append(systemTitle);
                const systemBounds = inner.querySelector('.cluster rect').getBoundingClientRect();
                for (const actor of actors) {
                    const box = actor.getBoundingClientRect();
                    if (!(box.right <= systemBounds.left + 1 || box.left >= systemBounds.right - 1)) {
                        throw new Error(`Actor inside the system: ${entry.file}`);
                    }
                }
                if (actors.length !== (entry.role === 'general' ? 6 : 1)) throw new Error(`Actor count: ${entry.file}`);
                const edges = inner.querySelector('.edgePaths');
                edges.replaceChildren();
                for (const [index, match] of [...source.matchAll(/(ADM|ENC|MOD|FIN|PLA|COD) --- (UC\d+)/g)].entries()) {
                    const actor = actors.find((node) => node.id.includes(`flowchart-${match[1]}-`));
                    const target = cases.find((node) => node.id.includes(`flowchart-${match[2]}-`));
                    const ellipse = target.querySelector('ellipse');
                    const centre = mapPoint(ellipse, Number(ellipse.getAttribute('cx')), Number(ellipse.getAttribute('cy')));
                    const radius = Number(ellipse.getAttribute('rx'));
                    const actorCircle = actor.querySelector('circle');
                    const actorMiddle = mapPoint(actorCircle, 24, 26);
                    const onRight = actorMiddle.x > centre.x;
                    const origin = mapPoint(actorCircle, onRight ? 8 : 40, 26);
                    const endX = centre.x + (onRight ? radius : -radius);
                    const channel = entry.role === 'general'
                        ? (onRight ? 730 + (index % 6) * 8 : 338 + (index % 6) * 8)
                        : (origin.x + endX) / 2;
                    const edge = document.createElementNS(NS, 'path');
                    edge.setAttribute('d', `M${origin.x} ${origin.y}H${channel}V${centre.y}H${endX}`);
                    edge.setAttribute('fill', 'none'); edge.setAttribute('stroke', 'black');
                    edge.setAttribute('stroke-width', '1'); edge.setAttribute('data-actor', match[1]);
                    edge.setAttribute('data-case', match[2]);
                    edges.append(edge);
                }
                const extents = cases.map((node) => {
                    const ellipse = node.querySelector('ellipse');
                    const centre = mapPoint(ellipse, 0, 0);
                    return { top: centre.y - Number(ellipse.getAttribute('ry')), bottom: centre.y + Number(ellipse.getAttribute('ry')) };
                }).sort((a, b) => a.top - b.top);
                for (let index = 1; index < extents.length; index++) {
                    if (extents[index].top - extents[index - 1].bottom < 8) throw new Error(`Overlapping use cases: ${entry.file}`);
                }
                const diagramBounds = inner.viewBox.baseVal;
                const landscape = entry.orientation === 'landscape';
                const width = landscape ? 1122.56 : 793.6;
                const height = landscape ? 793.6 : 1122.56;
                const top = 114;
                const footer = 56 + entry.notes.length * 18;
                const availableWidth = width - 64;
                const availableHeight = height - top - footer;
                const scale = Math.min(1, availableWidth / diagramBounds.width, availableHeight / diagramBounds.height);
                if (16 * scale < 12) throw new Error(`Text smaller than 9 pt on A4: ${entry.file} (${diagramBounds.width}x${diagramBounds.height})`);
                const frame = document.createElementNS(NS, 'svg');
                frame.setAttribute('xmlns', NS);
                frame.setAttribute('width', landscape ? '297mm' : '210mm');
                frame.setAttribute('height', landscape ? '210mm' : '297mm');
                frame.setAttribute('viewBox', `0 0 ${width} ${height}`);
                frame.setAttribute('role', 'img');
                const title = document.createElementNS(NS, 'title');
                title.textContent = `${entry.roleName || 'Sistema IND'} — ${entry.title}`;
                frame.append(title);
                const background = document.createElementNS(NS, 'rect');
                background.setAttribute('width', width);
                background.setAttribute('height', height);
                background.setAttribute('fill', 'white');
                frame.append(background);
                const text = (value, x, y, size = 14, bold = false) => {
                    const node = document.createElementNS(NS, 'text');
                    node.setAttribute('x', x); node.setAttribute('y', y);
                    node.setAttribute('font-family', 'Arial, sans-serif');
                    node.setAttribute('font-size', size); node.setAttribute('fill', 'black');
                    if (bold) node.setAttribute('font-weight', 'bold');
                    node.textContent = value;
                    frame.append(node);
                };
                text(entry.roleName || 'Sistema IND', 32, 38, 20, true);
                text(entry.title, 32, 64, 17, true);
                text(entry.scope, 32, 88, 13);
                const divider = document.createElementNS(NS, 'path');
                divider.setAttribute('d', `M32 101H${width - 32}`);
                divider.setAttribute('stroke', 'black'); frame.append(divider);
                inner.setAttribute('x', (width - diagramBounds.width * scale) / 2);
                inner.setAttribute('y', top);
                inner.setAttribute('width', diagramBounds.width * scale);
                inner.setAttribute('height', diagramBounds.height * scale);
                inner.removeAttribute('style');
                frame.append(inner);
                const noteStart = height - footer + 22;
                entry.notes.forEach((note, index) => text(note, 32, noteStart + index * 18, 12));
                text('Casos de uso · Perfiles predeterminados · Matriz UC: CASOS_DE_USO_Y_ACCESOS.md', 32, height - 20, 11);
                const xml = new XMLSerializer().serializeToString(frame);
                holder.remove();
                return { xml, width, height, cases: inner.querySelectorAll('.node ellipse').length, actors: actors.length, scale };
            }, { source, entry, iconBody: iconPack.icons["actor-uml"].body });
            fs.writeFileSync(path.join(directory, `${entry.file}.svg`), output.xml + '\n');
            outputs.push({ entry, ...output });
        }
        // Rasterize in offline mode: generated images must not load fonts or icons remotely.
        await context.setOffline(true);
        for (const output of outputs) {
            await page.setViewportSize({ width: Math.ceil(output.width), height: Math.ceil(output.height) });
            await page.setContent(`<!doctype html><html><body style="margin:0">${output.xml}</body></html>`);
            await page.locator('body > svg').screenshot({ path: path.join(directory, `${output.entry.file}.png`) });
            setPngResolution(path.join(directory, `${output.entry.file}.png`));
            console.log(`${output.entry.file}: ${output.cases} cases, ${output.actors} actors, A4 ${(16 * output.scale * 72 / 96).toFixed(1)} pt, offline PNG`);
        }
    } finally {
        await browser.close();
    }
})().catch((error) => { console.error(error.message); process.exit(1); });
