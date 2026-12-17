from pathlib import Path
import json
import re

root = Path(".")
package_path = root / "package.json"
package = json.loads(package_path.read_text())
package["name"] = "erion-beka-interactive-portfolio"
package["description"] = "An interactive 3D portfolio for Erion Beka, adapted from Bruno Simon Folio 2025."
package_path.write_text(json.dumps(package, indent=2) + "\n")

(root / "sources/data/projects.js").write_text("""export default [
    {
        title: 'Playground Life',
        titleSmall: [ 'Playground', 'Life' ],
        url: 'https://playground-life.com',
        attributes: { role: 'Founder & builder', with: 'Independent product' },
        distinctions: [],
        images: []
    },
    {
        title: 'Nexio Tech',
        titleSmall: [ 'Nexio', 'Tech' ],
        url: 'https://github.com/erionbeka',
        attributes: { role: 'E-commerce project', with: 'Independent experiment' },
        distinctions: [],
        images: []
    },
    {
        title: 'IT Operations',
        titleSmall: [ 'IT', 'Operations' ],
        url: 'https://github.com/erionbeka',
        attributes: { role: 'IT support & systems administration', with: 'Kolegji Heimerer' },
        distinctions: [],
        images: []
    }
]
""")

(root / "sources/data/social.js").write_text("""export default [
    { name: 'GitHub', url: 'https://github.com/erionbeka', align: 'right' },
    { name: 'Playground Life', url: 'https://playground-life.com', align: 'right' },
    { name: 'Email', url: 'mailto:info@playground-life.com', align: 'left' }
]
""")

p = root / "sources/Game/World/Areas/ProjectsArea.js"
s = p.read_text()
old = "        this.changeImage(imageIndex, direction, silent)"
new = """        if(this.navigation.current.images.length > 0)
            this.changeImage(imageIndex, direction, silent)
        else
            this.images.mesh.visible = false"""
if s.count(old) != 1:
    raise SystemExit("Could not safely patch ProjectsArea image handling")
p.write_text(s.replace(old, new))

p = root / "sources/Game/World/Areas/Areas.js"
s = p.read_text().replace("import { CareerArea } from './CareerArea.js'\n", "")
s = s.replace("            [ 'career', CareerArea ],\n", "")
p.write_text(s)

p = root / "sources/Game/Map.js"
s = p.read_text().replace("            { name: 'Career', respawnName: 'career', offset: { x: 0, y: -0.06 } },\n", "")
p.write_text(s)

p = root / "sources/index.html"
s = p.read_text()
replacements = {
    "<title>Bruno's</title>": "<title>Erion Beka — Interactive Portfolio</title>",
    "Bruno Simon's creative portfolio": "Erion Beka — IT operations, systems and independent projects",
    '<meta itemprop="name" content="Bruno Simon">': '<meta itemprop="name" content="Erion Beka">',
    '<meta name="twitter:title" content="Bruno Simon">': '<meta name="twitter:title" content="Erion Beka">',
    '<meta property="og:title" content="Bruno Simon">': '<meta property="og:title" content="Erion Beka">',
    '<meta property="og:url" content="https://bruno-simon.com/">': '<meta property="og:url" content="https://github.com/erionbeka/portfolio">',
    '<meta name="apple-mobile-web-app-title" content="Bruno\'s" />': '<meta name="apple-mobile-web-app-title" content="Erion" />',
    '<div class="title">Bruno\'s Home</div>': '<div class="title">Erion Beka</div>',
    '<p class="text">My name is <strong>Bruno Simon</strong>, and I\'m a <strong>creative developer</strong> (mostly for the web).</p>': '<p class="text">I lead IT support and work across systems, infrastructure and independent product development.</p>',
    '<p class="text">This is my portfolio. Please drive around to learn more about me and discover the many secrets of this world.</p>': '<p class="text">Drive around to explore Playground Life, Nexio Tech, IT operations and the experiments behind them.</p>',
    '<p class="text">And don\'t break anything!</p>': '<p class="text">Explore, experiment, and enjoy the ride.</p>',
    "Thank you for visiting my portfolio!": "Thanks for exploring this world.",
    "If you are curious about the stack and how I built this project, here’s everything you need to know.": "This experience is adapted from Bruno Simon’s open-source Folio 2025 and personalized with Erion’s projects and destinations.",
    '<h2 class="title">Three.js Journey</h2>': '<h2 class="title">The original world</h2>',
    'If you want to learn Three.js, I got you covered with this <a href="https://threejs-journey.com" target="_blank" rel="noreferrer">huge course</a>.': "The original world, vehicle, physics and interaction systems were created by Bruno Simon. The source is available under the MIT license.",
    "It contains everything you need to start building awesome stuff with Three.js (and much more).": "This adaptation keeps the original license and credits intact.",
    '<h2 class="title">Devlogs</h2>': '<h2 class="title">Technology</h2>',
    'I’ve been making devlogs since the very start of this portfolio and you can find them all on my <a href="https://www.youtube.com/playlist?list=PL5nApUt6Z8sTZxEsEMd8x89OCKCAAfNL0" target="_blank" rel="noreferrer">Youtube channel</a>.': "The experience uses Three.js, WebGPU / WebGL, Rapier physics, GSAP and Howler.js.",
    '<h2 class="title">Source code</h2>': '<h2 class="title">Source & credits</h2>',
    'The code is available on <a href="https://github.com/brunosimon/folio-2025" target="_blank" rel="noreferrer">GitHub</a> under <a href="https://choosealicense.com/licenses/mit/" target="_blank" rel="noreferrer">MIT license</a>. Even the Blender files are there, so have fun!': 'Original source and 3D assets by Bruno Simon: <a href="https://github.com/brunosimon/folio-2025" target="_blank" rel="noreferrer">Folio 2025 on GitHub</a>, released under the <a href="https://choosealicense.com/licenses/mit/" target="_blank" rel="noreferrer">MIT license</a>.',
    'For security reasons, I’m not sharing the server code, but the portfolio works without it.': "The original project’s MIT license is preserved in this repository.",
    '<h2 class="title">Musics</h2>': '<h2 class="title">Music credit</h2>',
    'The music you hear was made especially for this portfolio by the awesome Kounine': 'The original portfolio music was created by Kounine',
    '<h2 class="title">Some more links</h2>': '<h2 class="title">Explore</h2>'
}
for old_text, new_text in replacements.items():
    if old_text not in s:
        print("Text not found for replacement:", old_text[:80])
    s = s.replace(old_text, new_text)
s = re.sub(r'\s*<!-- Analytics -->.*?</script>', '', s, flags=re.S)
s = s.replace("https://bruno-simon.com/social/share-image.png?cb=a", "https://github.com/erionbeka.png")
p.write_text(s)

p = root / "sources/Game/Title.js"
s = p.read_text().replace("document.title = 'Bruno' + title.join('')", "document.title = 'Erion' + title.join('')")
p.write_text(s)

favicon = root / "static/favicons/favicon.svg"
if favicon.exists():
    favicon.write_text("""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#29232b"/><circle cx="32" cy="32" r="27" fill="none" stroke="#ff87a2" stroke-width="2"/><path d="M43 19H23v26h20M23 32h17" fill="none" stroke="#ff87a2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>""")

(root / "README.md").write_text("""# Erion Beka — Interactive 3D Portfolio

This portfolio is a personalized adaptation of [Bruno Simon's Folio 2025](https://github.com/brunosimon/folio-2025), used under its MIT license.

The original world engine, vehicle, physics, modelling, rendering and interaction systems are credited to Bruno Simon. The portfolio content, projects and links are adapted for Erion Beka. The original MIT license is preserved in [LICENSE](./LICENSE).

## Run locally

    npm install --force
    npm run dev

## Build

    npm run build

## Controls

- WASD / arrow keys: drive
- Shift: boost
- B / Ctrl: brake
- Space: jump
- Enter: interact
- M: map
- Drag: rotate camera
- Scroll: zoom

## Credits

- Original experience and source: Bruno Simon — https://github.com/brunosimon/folio-2025
- Three.js: https://threejs.org/
- Rapier physics: https://rapier.rs/
- Music: Kounine (as credited by the original project)
""")
