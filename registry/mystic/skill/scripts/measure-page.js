/*
 * Measures how a site stands in the window: whether the first screen is at eye level, how much room lies below the
 * navigation, between the sections and at the sides, and whether the navigation stays at hand with the main action in it.
 * It also finds what looks the same on every site: the bar of the browser, and links that only get a line under the
 * pointer. On touch it finds what is too small for a finger. The rules are in ../rules/first-screen.md and
 * ../rules/sites.md.
 *
 * It runs in the page, on every finished page of the site. No shell is needed and nothing is copied into the project:
 * paste all of it into the console or into the tool that runs code on a page, or let that tool load it:
 *
 *   await new Promise((done, fail) => document.head.append(Object.assign(document.createElement("script"),
 *     { src: "https://mysticui.com/docs/measure-page.js", onload: done, onerror: fail })))
 *
 * Then `measurePage()` answers at the top of the page, at 1440x900, 1920x1080, 2560x1300, 1280x720 and 390x844, the last
 * one with touch. It stays there while the size of the window changes. `await measurePage.pauses(20)` waits 20 seconds
 * and tells how long the picture stood still. Call it right after the page has opened, in a new profile of the browser.
 * `await measurePage.moves()` goes down the page and names the sections in which nothing moves, about 3 seconds for each.
 *
 * It changes nothing and sends nothing. The answer is a text: what is wrong, by how much, and what it should be. "Look"
 * is something it cannot decide.
 */
globalThis.measurePage = () => {
  const wide = innerWidth >= 1024
  const wrong = []
  const look = []
  const px = (value) => `${Math.round(value)}px`
  const clear = (color) => /^transparent$|rgba\(.+, 0\)$|\/ 0\)$/.test(color)

  const box = (element) => {
    const { left, right, top, bottom, width, height } = element.getBoundingClientRect()
    return { left, right, top: top + scrollY, bottom: bottom + scrollY, width, height }
  }
  const seen = (element) => {
    const { width, height } = element.getBoundingClientRect()
    if (width < 3 || height < 3) return false
    return element.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true
  }
  const isPicture = (element) => /^(img|video|canvas|picture|svg)$/i.test(element.tagName)

  /** Every piece of text with where it stands. */
  const textsIn = (root) => {
    const found = []
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const { data, parentElement } = walker.currentNode
      if (!data.trim() || !seen(parentElement)) continue
      const range = document.createRange()
      range.selectNodeContents(walker.currentNode)
      const at = box(range)
      if (at.width > 2 && at.height > 2) found.push({ ...at, text: data.trim().replace(/\s+/g, " ") })
    }
    return found
  }

  /** The top of its capital letters. The box of a large title begins higher. */
  const topOf = (title) => {
    const style = getComputedStyle(title)
    const size = parseFloat(style.fontSize)
    const line = parseFloat(style.lineHeight) || size * 1.2
    return box(title).top + parseFloat(style.paddingTop) + Math.max(0, (line - size * 0.72) / 2)
  }

  // The first screen
  const title = [...document.querySelectorAll("h1")].find(seen)
  const header = [...document.querySelectorAll("header, nav, [role=banner]")].find((one) => seen(one) && box(one).top < 80)
  const first = title && (title.closest("section, header") ?? title.parentElement)
  if (!title) look.push("There is no h1, so the first screen was not measured.")
  else {
    const inHeader = (element) => header && header !== first && header.contains(element)
    const words = { ...box(title), top: topOf(title) }

    // What stands beside the title: a panel, or a picture that does not fill the window
    const beside = [...first.querySelectorAll("*")]
      .filter((one) => {
        if (one.contains(title) || title.contains(one) || inHeader(one) || !seen(one)) return false
        const at = box(one)
        if (at.width < 200 || at.height < 120 || at.width > innerWidth * 0.8) return false
        if (at.top > words.bottom || at.bottom < words.top) return false
        const range = document.createRange()
        range.selectNodeContents(title)
        const { left, right } = range.getBoundingClientRect()
        if (at.left < right - 8 && at.right > left + 8) return false
        return isPicture(one) || !clear(getComputedStyle(one).backgroundColor)
      })
      .map((one) => ({ ...box(one), picture: isPicture(one) }))
      .sort((a, b) => a.picture - b.picture || b.width * b.height - a.width * a.height)[0]
    // A panel has one right place. A picture is part of a composition, so there it only says where to look.
    const sure = beside?.picture ? look : wrong

    // The title and what follows it closely: its line, a button, a row of fields
    const inColumn = [...textsIn(first), ...[...first.querySelectorAll("button, input, a")].filter(seen).map(box)]
      .filter((at) => at.left < words.right && at.right > words.left && at.top >= words.top)
      .filter((at) => !beside || at.right <= beside.left + 8 || at.left >= beside.right - 8)
      .sort((a, b) => a.top - b.top)
    for (const at of inColumn) if (at.top - words.bottom <= 64) words.bottom = Math.max(words.bottom, at.bottom)

    // Without anything beside it, a panel or a picture right below the title belongs to it, as far as one sees it
    const under =
      !beside &&
      [...first.querySelectorAll("*")]
        .filter((one) => !one.contains(title) && !inHeader(one) && seen(one))
        .filter((one) => isPicture(one) || !clear(getComputedStyle(one).backgroundColor))
        .map(box)
        .filter((at) => at.width > innerWidth * 0.2 && at.height > 160 && at.top >= box(title).bottom - 8 && at.top < innerHeight * 0.8)
        .reduce((end, at) => Math.max(end, Math.min(at.bottom, innerHeight)), 0)

    const top = Math.min(words.top, beside?.top ?? Infinity)
    const bottom = Math.max(words.bottom, beside?.bottom ?? 0)
    const which = beside && beside.top < words.top ? "the panel or picture beside the title" : "the title"

    if (header) {
      const links = [...header.querySelectorAll("a, button")].filter(seen)
      const texts = links.length ? links.flatMap(textsIn) : textsIn(header)
      const end = Math.max(...texts.map((at) => at.bottom).filter((value) => value < Math.min(top, 160)), 0)
      const least = wide ? 96 : 32
      if (end && top - end < least - 2)
        wrong.push(`Below the navigation: ${px(top - end)} from its words to ${which}. At least ${least}px.`)
      const middle = (top + Math.max(bottom, under || 0)) / 2 / innerHeight
      const percent = `${Math.round(middle * 100)}%`
      if (wide && beside) {
        const move = Math.abs(middle - 0.42) * innerHeight
        if (middle < 0.38)
          sure.push(`Eye level: the middle of the title and what is beside it is at ${percent} of the window. It belongs at 38 to 46%, so about ${px(move)} lower.`)
        if (middle > 0.46 && top - end > least + 16)
          sure.push(`Eye level: the middle of the title and what is beside it is at ${percent} of the window. It belongs at 38 to 46%, so about ${px(move)} higher.`)
      } else if (wide && under && middle < 0.38)
        wrong.push(`Eye level: the middle of the title and what is below it is at ${percent} of the window. It belongs at 38 to 46%, so about ${px((0.42 - middle) * innerHeight)} lower. Let the picture grow, or the space above and below.`)
      else if (wide && middle < 0.38)
        look.push(`The words of the first screen have their middle at ${percent} of the window. They belong at 38 to 46%.`)
    }
    // What is drawn in a canvas has no place that can be read. It may not have come up yet
    const drawn = [...first.querySelectorAll("canvas")].find((one) => box(one).top < 160 && box(one).width > innerWidth * 0.6)
    if (header && drawn)
      look.push(`The first screen is drawn in a canvas. Look at it: words or things in it begin ${wide ? 96 : 32}px or more below the words of the navigation too.`)
    if (wide && beside) {
      const starts = Math.abs(words.top - beside.top)
      const middles = Math.abs(words.top + words.bottom - beside.top - beside.bottom) / 2
      if (starts > 16 && middles > 16)
        sure.push(`The title and what is beside it: one begins ${px(starts)} lower than the other. They begin on one line, or have the same middle.`)
      if (beside.bottom > innerHeight + 2 && beside.top < innerHeight)
        look.push(`The panel beside the title ends ${px(beside.bottom - innerHeight)} below the window.`)
    }
  }

  // The navigation. A short page around one form may let it go
  const height = document.documentElement.scrollHeight
  const form = height < innerHeight * 3 && [...document.querySelectorAll("main form, form")].some(
    (one) => seen(one) && !header?.contains(one) && !one.closest("footer") && one.querySelectorAll("input:not([type=hidden]), textarea, select").length > 2
  )
  if (!header) look.push("There is no header or nav at the top, so the navigation was not measured.")
  else if (!form) {
    const links = [...header.querySelectorAll("a, button")].filter(seen)
    const holds = (one) => links.filter((link) => one.contains(link)).length >= links.length / 2
    const around = []
    for (let one = header; one && one !== document.body; one = one.parentElement) around.push(one)
    const layers = [...around, ...[...header.querySelectorAll("*")].filter(holds)]
    const stays = layers.some((one) => {
      const { position } = getComputedStyle(one)
      // What is sticky only stays as long as the box around it goes on
      return position === "fixed" || (position === "sticky" && one.parentElement.offsetHeight > height * 0.7)
    })
    if (!stays && height > innerHeight * 3)
      wrong.push("The navigation leaves with the first screen. Let it stay, or come back when one scrolls up.")
    const painted = (one) => {
      const { backgroundColor, backgroundImage, backdropFilter } = getComputedStyle(one)
      return !clear(backgroundColor) || backgroundImage !== "none" || (backdropFilter && backdropFilter !== "none")
    }
    if (stays && ![...layers, ...links.flatMap((link) => [link, link.parentElement])].some(painted))
      look.push("The navigation stays, but has no ground here. It needs one as soon as something passes below it.")
    const bar = layers.find((one) => painted(one) && one.offsetHeight < 120)
    if (stays && bar) {
      const { backgroundColor, boxShadow, borderBottomWidth, borderBottomColor, backdropFilter } = getComputedStyle(bar)
      const alpha = (color) => (/^(rgb|hsl)a?\([^/]*$/.test(color) && color.split(",").length < 4 ? 1 : parseFloat(color.match(/[/,]\s*([\d.]+)\)$/)?.[1] ?? "1"))
      // A shadow that lies inside, or can hardly be seen, keeps no edge
      const outside = boxShadow.split(/,(?![^(]*\))/).some((one) => one !== "none" && !one.includes("inset") && alpha(one.match(/[a-z]+\([^)]*\)/)?.[0] ?? "") > 0.05)
      const line = parseFloat(borderBottomWidth) > 0 && alpha(borderBottomColor) > 0.05
      const same = [...document.querySelectorAll("main *")].filter((one) => {
        if (one.offsetWidth < 240 || one.offsetHeight < 140 || getComputedStyle(one).backgroundColor !== backgroundColor) return false
        const [at, own] = [box(one), box(bar)]
        return seen(one) && at.left < own.right && at.right > own.left && !clear(backgroundColor)
      })
      const floats = bar.offsetWidth < innerWidth - 8
      if (floats && same.length && !outside && !line && backdropFilter === "none")
        wrong.push(`The navigation has the color of ${same.length} cards that pass below it, so its edge gets lost there. Give it a line and a soft shadow. If it gets them as soon as one scrolls, this is fine.`)
    }
    if (wide) {
      const buttons = links.filter((link) => painted(link) && link.textContent.trim().length > 1)
      // On its own page it may be marked, like the word of any other page
      if (!buttons.some((link) => link.getAttribute("aria-current") === null || link === links.at(-1)))
        wrong.push("The navigation has no main action. Put what people came to do at its end, as a button.")
      const holder = (link) => [link, ...link.querySelectorAll("*")].findLast((one) => [...one.childNodes].some((node) => node.nodeType === 3 && node.data.trim())) ?? link
      const words = links
        .filter((link) => link.matches("nav *") && !buttons.includes(link) && /[a-z]{2}/i.test(link.textContent) && !/^(tel|mailto):/.test(link.getAttribute("href") ?? ""))
        .flatMap((link) => textsIn(link).slice(0, 1).map((at) => ({ ...at, size: parseFloat(getComputedStyle(holder(link)).fontSize) })))
        // Not what an open menu shows, whose words may be large
        .filter((at) => at.top < 100 && at.size < 40)
        .sort((a, b) => a.left - b.left)
      if (words.length > 7) look.push(`The navigation has ${words.length} words. Four to seven can be read at a glance.`)
      const small = [...words].sort((a, b) => a.size - b.size)[words.length >> 1]
      if (small && (small.size < 13.5 || small.size > 17.5)) look.push(`"${small.text.slice(0, 24)}" in the navigation is ${px(small.size)} large. Its words have 14 to 16px.`)
      const apart = words.slice(1).map((at, index) => at.left - words[index].right).filter((space) => space > 0 && space < 100)
      const [space] = apart.sort((a, b) => a - b)
      if (space < 20 || space > 44) look.push(`The words of the navigation stand ${px(space)} apart. 24 to 32px is usual.`)
    }
  }

  // The sections
  /** What a section stands on: its own color, that of a part that fills it, or that of the page. */
  const groundOf = (section) => {
    const size = section.offsetWidth * section.offsetHeight
    const fills = (one) => one.offsetWidth * one.offsetHeight > size * 0.85 && seen(one)
    for (const one of [section, ...section.querySelectorAll(":scope > *, :scope > * > *, :scope > * > * > *")]) {
      if (one !== section && !(one.offsetWidth ? fills(one) : false)) continue
      const { backgroundColor, backgroundImage } = getComputedStyle(one)
      if (isPicture(one) || backgroundImage !== "none") return { color: "a picture", element: one }
      if (!clear(backgroundColor)) return { color: backgroundColor, element: one }
    }
    let above = section.parentElement
    while (above && clear(getComputedStyle(above).backgroundColor)) above = above.parentElement
    return { color: above ? getComputedStyle(above).backgroundColor : "", element: null }
  }
  /** Its first and its last text, control, card or picture. */
  const contentOf = (section) => {
    const all = box(section)
    const parts = [...section.querySelectorAll("*")].filter((one) => {
      if (!seen(one) || box(one).height > all.height * 0.85) return false
      if (one.matches("button, input, a") || isPicture(one)) return true
      return !clear(getComputedStyle(one).backgroundColor)
    })
    // What stays in the window while one scrolls comes to rest at the end of what it lies in
    const rests = [...section.querySelectorAll("*")]
      .filter((one) => getComputedStyle(one).position === "sticky" && seen(one))
      .map((one) => ({ ...box(one), bottom: box(one.parentElement).bottom - parseFloat(getComputedStyle(one.parentElement).paddingBottom) }))
    const inside = [...textsIn(section), ...parts.map(box), ...rests].filter((at) => at.top >= all.top - 1 && at.bottom <= all.bottom + 1)
    const heading = [...section.querySelectorAll("h2, h3")].find(seen)
    const first = Math.min(all.bottom, ...inside.map((at) => at.top))
    return {
      /** A picture or a color that begins at the very edge does so on purpose. */
      flush: parts.some((one) => Math.abs(box(one).top - all.top) < 12),
      start: heading && Math.abs(box(heading).top - first) < 24 ? topOf(heading) : first,
      end: Math.max(all.top, ...inside.map((at) => at.bottom)),
    }
  }
  const sections = [...document.querySelectorAll("section, footer, main > div, main > article")]
    .filter((one) => seen(one) && one.offsetHeight > 200 && one.offsetWidth > Math.min(innerWidth * 0.6, 900))
    .filter((one) => !one.closest("[role=dialog]") && !one.parentElement.closest("section, footer"))
    .filter((one) => !/^(DIV|ARTICLE)$/.test(one.tagName) || !one.querySelector("section"))
  const side = [64, 96]
  const [least, most] = wide ? [96, 168] : [72, 128]
  const onOne = []
  const atEdge = []
  let measured = 0
  for (const [index, section] of sections.entries()) {
    const before = sections[index - 1]
    const heading = [...section.querySelectorAll("h2")].find(seen)
    if (!before || !heading) continue
    measured++
    const name = `"${heading.textContent.trim().replace(/\s+/g, " ").slice(0, 32)}"`
    const { start, flush } = contentOf(section)
    const { end } = contentOf(before)
    const [ground, last] = [groundOf(section), groundOf(before)]
    // Its ground may end before the section does. What follows then stands on that of the page already.
    const below = last.element && end > box(last.element).bottom + 1
    if ((ground.color === last.color && ground.color !== "a picture") || (below && !ground.element)) {
      const room = start - end
      if (!flush && (room < least - 8 || room > most + 16)) onOne.push(`${px(room)} above ${name}`)
      continue
    }
    const edge = ground.element ? box(ground.element).top : last.element ? box(last.element).bottom : box(section).top
    for (const [where, room] of [["before", edge - end], ["after", start - edge]]) {
      // What goes to the edge on purpose, and the end of the first screen
      if (where === "before" && (room < 12 || before === first || before.contains(title))) continue
      if (where === "after" && flush) continue
      if (room < side[0] - 8 || room > side[1] + 16) atEdge.push(`${px(room)} ${where} the edge above ${name}`)
    }
  }
  if (onOne.length)
    wrong.push(`Between sections on one ground, from the end of one to the next title: ${least} to ${most}px. Here: ${onOne.join(", ")}.`)
  if (atEdge.length)
    wrong.push(`Where the ground changes: ${side[0]} to ${side[1]}px on each side of the edge. Here: ${atEdge.join(", ")}.`)

  // The sides
  // Short ones are the labels of a chart or a map, which may go to the edge
  const readable = sections.flatMap(textsIn).filter(({ left, text }) => left >= 0 && text.length > 12)
  const [nearest] = readable.sort((a, b) => a.left - b.left)
  const room = wide ? 48 : 16
  if (nearest && nearest.left < room - 1)
    look.push(`"${nearest.text.slice(0, 32)}" stands ${px(nearest.left)} from the side of the window. What one reads keeps ${room}px.`)
  const over = document.documentElement.scrollWidth - document.documentElement.clientWidth
  if (over > 0) wrong.push(`The page scrolls sideways by ${px(over)}.`)

  // Links whose hover is only a line below the word
  const plain = new Set()
  const lines = (rules, outer) => {
    for (const rule of rules) {
      const own = rule.selectorText
      // Tailwind writes the hover into the class: .a { &:hover { … } }
      const full = own && outer ? (own.includes("&") ? own.replaceAll("&", `:is(${outer})`) : `:is(${outer}) ${own}`) : (own ?? outer)
      const says = rule.style ? `${rule.style.textDecorationLine} ${rule.style.textDecoration}` : ""
      if (full?.includes(":hover") && says.includes("underline")) {
        try {
          for (const link of document.querySelectorAll(full.replaceAll(":hover", ""))) if (link.matches("a")) plain.add(link)
        } catch {
          // A selector that only counts under the pointer
        }
      }
      if (rule.cssRules?.length) lines(rule.cssRules, full)
    }
  }
  for (const sheet of document.styleSheets) {
    try {
      lines(sheet.cssRules)
    } catch {
      // From another address, and closed to scripts
    }
  }
  const underlined = [...plain].filter((link) => seen(link) && !getComputedStyle(link).textDecorationLine.includes("underline"))
  if (wide && underlined.length > 2)
    wrong.push(`${underlined.length} links only get a line below them under the pointer, such as "${underlined[0].textContent.trim().slice(0, 24)}". Let the word change its strength or color instead, or give it a faint ground.`)

  // What a finger presses. A press may reach further than the thing looks, so it counts where it still arrives
  const touch = matchMedia("(pointer: coarse)").matches
  if (touch) {
    const [left, top] = [scrollX, scrollY]
    const tight = []
    let pressed = 0
    const controls = "a[href], button, select, textarea, input:not([type=hidden]), [role=button]"
    for (const one of document.querySelectorAll(controls)) {
      if (!seen(one) || one.type === "range") continue
      // A link inside a sentence is as high as its line
      const around = one.parentElement.textContent.trim().length - one.textContent.trim().length
      if (one.matches("a") && getComputedStyle(one).display === "inline" && around > 3) continue
      scrollTo({ top: box(one).top - innerHeight / 2, behavior: "instant" })
      const at = one.getBoundingClientRect()
      const [x, y] = [at.left + at.width / 2, at.top + at.height / 2]
      const arrives = (dx, dy) => {
        const hit = document.elementFromPoint(x + dx, y + dy)
        return hit && (one.contains(hit) || [...(one.labels ?? [])].some((label) => label.contains(hit)))
      }
      if (!arrives(0, 0)) continue
      pressed++
      const reach = (dx, dy) => {
        let far = 0
        while (far < 44 && arrives(dx * (far + 1), dy * (far + 1))) far++
        // Where the next thing to press begins, it may end
        if (document.elementFromPoint(x + dx * (far + 1), y + dy * (far + 1))?.closest(controls)) beside = true
        return far
      }
      let beside = false
      const across = reach(1, 0) + reach(-1, 0) + 1
      const narrow = across < 40 && !(beside && across > 23)
      beside = false
      const down = reach(0, 1) + reach(0, -1) + 1
      const low = down < 43 && !(beside && down > 23)
      if (narrow || low) tight.push(`"${(one.textContent.trim() || one.ariaLabel || one.name || one.tagName).slice(0, 24)}" ${Math.max(across, across < 40 ? 0 : Math.round(at.width))}x${down}px`)
    }
    scrollTo({ left, top, behavior: "instant" })
    if (tight.length)
      wrong.push(`${tight.length} of ${pressed} things one presses are too small for a finger, such as ${tight.slice(0, 4).join(", ")}. A press arrives on 44px, also at the links of the footer. The thing itself need not look larger.`)
  }

  // Small print in a tool, that is where one sets something. The components have sizes of their own
  const scale = (one) => (one instanceof SVGElement ? (one.getScreenCTM?.()?.a ?? 1) : 1)
  const tools = [...document.querySelectorAll("section, form")].filter((one) => !one.closest("footer") && one.querySelector("input:not([type=hidden]), select, [role=slider]"))
  const print = [...new Set(tools.flatMap((tool) => [...tool.querySelectorAll("*")]))]
    .filter((one) => [...one.childNodes].some((node) => node.nodeType === 3 && node.data.trim()) && seen(one) && !one.closest("[data-slot]"))
    .map((one) => ({ text: one.textContent.trim(), size: parseFloat(getComputedStyle(one).fontSize) * scale(one) }))
    .filter(({ size }) => size < 12.75)
    .sort((a, b) => a.size - b.size)
  if (print.length)
    look.push(`${print.length} texts in a tool are smaller than 13px, such as "${print[0].text.slice(0, 24)}" with ${print[0].size.toFixed(1)}px. Only in a small picture of the product may they be.`)

  // The bar of the page. On touch that of the device stays
  const page = getComputedStyle(document.documentElement)
  const own = page.scrollbarWidth === "none" || page.scrollbarColor !== "auto" || getComputedStyle(document.documentElement, "::-webkit-scrollbar").width !== "auto"
  if (!own && matchMedia("(pointer: fine) and (forced-colors: none)").matches && document.documentElement.scrollHeight > innerHeight)
    wrong.push("The page has the scrollbar of the browser. Give it one that belongs to the design.")

  return [
    `${innerWidth}x${innerHeight}: ${wrong.length ? `${wrong.length} to fix` : "nothing to fix"}. Measured: ${title ? "the first screen" : "no first screen"}, ${measured} of ${sections.length} sections${touch || wide ? "" : ", not what a finger presses, because touch is off"}.`,
    ...wrong.map((text) => `- ${text}`),
    ...look.map((text) => `- Look: ${text}`),
  ].join("\n")
}

/** How long the picture stood still, from now on. Code that is quick in each frame does not prove that it never does. */
globalThis.measurePage.pauses = async (seconds = 20) => {
  if (document.hidden) return "Not measured: a page that is not in front draws nothing."
  const from = performance.now()
  const pauses = []
  let last = from
  await new Promise((done) => {
    const frame = (now) => {
      if (now - last > 50) pauses.push({ at: last / 1000, long: now - last })
      last = now
      if (now - from < seconds * 1000) requestAnimationFrame(frame)
      else done()
    }
    requestAnimationFrame(frame)
  })
  // While a page opens there is always something to prepare. Later nothing excuses a pause
  const told = (name, some) => {
    const list = some.sort((a, b) => b.long - a.long).slice(0, 5).map(({ at, long }) => `${Math.round(long)}ms at ${at.toFixed(1)}s`)
    return `${name}: ${some.length ? `${some.length} above 50ms, the longest ${list.join(", ")}` : "no pause above 50ms"}.`
  }
  return [
    `Pauses between two frames, from ${(from / 1000).toFixed(1)}s after opening, over ${seconds}s. Measure twice to see which of them stay.`,
    ...(from < 3000 ? [`- ${told("In the first 3s", pauses.filter(({ at }) => at < 3))}`] : []),
    `- ${told("After that", pauses.filter(({ at }) => at >= 3))}`,
  ].join("\n")
}

/** Goes to each section once, as one who scrolls does, and tells in which ones nothing moves and whose titles fade in. */
globalThis.measurePage.moves = async (seconds = 2.5) => {
  if (document.hidden) return "Not measured: a page that is not in front draws nothing."
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "Not measured: less motion is on, so nothing should move."
  const back = [scrollX, scrollY]
  const wait = (time) => new Promise((done) => setTimeout(done, time))
  const all = "section, footer"
  const sections = [...document.querySelectorAll(all)].filter((one) => !one.parentElement.closest(all) && one.offsetHeight > 240)
  if (!sections.length) return "Not measured: there is no section on this page. Each part of a page is a <section>."
  const still = []
  const fading = []
  const unsure = []
  for (const section of sections) {
    const title = [...section.querySelectorAll("h1, h2, h3")].find((one) => one.offsetHeight > 2)
    const name = title ? `"${title.innerText.trim().replace(/\s+/g, " ").slice(0, 40)}"` : section.matches("footer") ? "the footer" : `section ${sections.indexOf(section) + 1}`
    let moved = 0
    const watch = new MutationObserver((changes) => (moved += changes.length))
    watch.observe(section, { attributes: true, attributeFilter: ["style", "transform", "d", "x", "y", "cx", "cy", "r", "width", "height", "points", "src"], characterData: true, childList: true, subtree: true })
    const strength = () => {
      let value = 1
      for (let one = title; one && one !== section.parentElement; one = one.parentElement) value *= Number(getComputedStyle(one).opacity)
      return value
    }
    // A tall one, such as a story in steps, is gone through from its beginning to its end
    const { top, height } = section.getBoundingClientRect()
    const from = top + scrollY
    const places = height > innerHeight * 1.8 ? [0, 0.33, 0.67, 1].map((part) => from + part * (height - innerHeight)) : [from + (height - innerHeight) / 2]
    let faint = 1
    for (const place of places) {
      scrollTo({ top: place, behavior: "instant" })
      // Bars and links that only answer to the scrolling itself are done by then
      const end = performance.now() + (seconds * 1000) / Math.min(places.length, 2)
      while (performance.now() < end) {
        if (title && place === places[0]) faint = Math.min(faint, strength())
        const running = document.getAnimations().some(({ playState, effect }) => playState === "running" && effect?.target && section.contains(effect.target))
        const film = [...section.querySelectorAll("video")].some((one) => !one.paused && !one.ended)
        if (running || film || (section.querySelector("animate, animateTransform, animateMotion") && !section.querySelector("svg")?.animationsPaused?.())) moved++
        await wait(80)
      }
    }
    watch.disconnect()
    if (title && faint < 0.9 && strength() > 0.95) fading.push(name)
    if (moved < 3) (section.querySelector("canvas") ? unsure : still).push(name)
  }
  scrollTo({ left: back[0], top: back[1], behavior: "instant" })
  return [
    `Movement in ${sections.length} sections: ${sections.length - still.length - unsure.length} move.`,
    ...(still.length ? [`- ${still.length} stand still: ${still.join(", ")}. What a section shows happens in front of one, also with prices, questions and contact.`] : []),
    ...(fading.length ? [`- Titles that fade in: ${fading.join(", ")}. They are there from the start, only what the section shows moves.`] : []),
    ...(unsure.length ? [`- Look: what is drawn in a canvas can't be read here: ${unsure.join(", ")}.`] : []),
  ].join("\n")
}

measurePage()
