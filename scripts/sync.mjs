/**
 * Brings this repository to what mysticui.com hands out right now: the source of every free component,
 * its guide, and the list in the README. Everything it writes can be read there by anyone.
 *
 * Nothing is written before all of it has arrived, so a site that answers only half leaves no gap.
 */
import { execFileSync } from "node:child_process"
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, posix } from "node:path"

const SITE = process.env.SITE ?? "https://mysticui.com"
/** The only places that are written, and emptied first. */
const PLACES = ["registry/mystic", "docs"]

async function get(path) {
  const reply = await fetch(`${SITE}/${path}`, { signal: AbortSignal.timeout(20_000) })
  if (!reply.ok) throw new Error(`${path} answered ${reply.status}`)
  return reply.text()
}

const files = new Map()

/** The site keeps its guides in public/docs, they are in docs here. */
const placeOf = (path) => path.replace(/^public\/docs\//, "docs/")

function keep(path, content) {
  const place = placeOf(path)
  if (posix.normalize(place) !== place || !PLACES.some((start) => place.startsWith(`${start}/`)))
    throw new Error(`${path} does not belong here`)
  files.set(place, `${content.trimEnd()}\n`)
}

const registry = JSON.parse(await get("r/registry.json"))
const queue = registry.items.map(({ name }) => name)
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let name = queue.shift(); name; name = queue.shift()) {
      if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`${name} is no name`)
      for (const { path, content } of JSON.parse(await get(`r/${name}.json`)).files) {
        if (!content) throw new Error(`${path} came without its content`)
        keep(path, content)
      }
    }
  }),
)
keep("docs/guidelines.md", await get("docs/guidelines.md"))

const list = [...(await get("llms.txt")).matchAll(/^- \[(.+?)\]\(\S+\/docs\/([a-z0-9-]+)\.md\): (.+)$/gm)]
  .filter(([, , name]) => name !== "guidelines")
  .map(([, title, name, text]) => ({ title, name, text }))
  .sort((one, other) => one.name.localeCompare(other.name))
if (!list.length) throw new Error("llms.txt names no components")

const table = `${list.length} components, all with the MIT license.

| Component | What it does | |
|---|---|---|
${list.map(({ title, name, text }) => `| [${title}](${SITE}/${name}) | ${text.replaceAll("|", "\\|")} | [Code](registry/mystic/ui/${name}.tsx) · [Guide](docs/${name}.md) |`).join("\n")}`

const readme = readFileSync("README.md", "utf8")
const marks = /(<!-- components -->\n)[\s\S]*?(<!-- \/components -->)/
if (!marks.test(readme)) throw new Error("README.md has no place for the list")

for (const place of PLACES) rmSync(place, { recursive: true, force: true })
for (const [path, content] of files) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}
writeFileSync("README.md", readme.replace(marks, (_, start, end) => `${start}${table}\n${end}`))
writeFileSync(
  "registry.json",
  `${JSON.stringify(registry, (key, value) => (key === "path" ? placeOf(value) : value), 2)}\n`,
)

/* What to call the change: the components it is about, new ones first */
const git = (...args) => execFileSync("git", args, { encoding: "utf8" })
git("add", "--all")
const titles = new Map(list.map(({ name, title }) => [name, title]))
const about = { A: [], M: [], D: [] }
for (const line of git("diff", "--cached", "--name-status", "--no-renames").split("\n")) {
  const [, how, name] = /^([AMD])\tregistry\/mystic\/ui\/(.+)\.tsx?$/.exec(line) ?? []
  if (how && (titles.has(name) || how === "D")) about[how].push(titles.get(name) ?? name)
}
const naming = (word, names) =>
  names.length > 4 ? `${word} ${names.length} components` : names.length ? `${word} ${names.join(", ")}` : ""
const parts = [naming("add", about.A), naming("update", about.M), naming("remove", about.D)].filter(Boolean)
const message = parts.join(", ") || "update the shared parts and guides"
const title = message[0].toUpperCase() + message.slice(1)

console.log(`${files.size} files. ${title}`)
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `title=${title}\n`)
