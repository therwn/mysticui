/**
 * Brings this repository to what mysticui.com hands out right now: the source of every free component,
 * and its guide. Everything it writes can be read there by anyone.
 *
 * Nothing is written before all of it has arrived, so a site that answers only half leaves no gap.
 */
import { execFileSync } from "node:child_process"
import { appendFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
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

/* Only the components themselves are named in a commit, not the parts they share */
const titles = new Map(
  [...(await get("llms.txt")).matchAll(/^- \[(.+?)\]\(\S+\/docs\/([a-z0-9-]+)\.md\)/gm)].map(
    ([, title, name]) => [name, title],
  ),
)
if (titles.size < 2) throw new Error("llms.txt names no components")

for (const place of PLACES) rmSync(place, { recursive: true, force: true })
for (const [path, content] of files) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}
writeFileSync(
  "registry.json",
  `${JSON.stringify(registry, (key, value) => (key === "path" ? placeOf(value) : value), 2)}\n`,
)

/* What to call the change: the components it is about, new ones first */
const git = (...args) => execFileSync("git", args, { encoding: "utf8" })
git("add", "--all")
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
