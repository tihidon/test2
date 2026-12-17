import os
from datetime import datetime, timedelta, timezone

from playwright.sync_api import expect, sync_playwright


# Only the explicit fast-forward calls should advance the game during assertions.
def install_test_clock(page, start=None):
    start = start or datetime(2026, 12, 1, tzinfo=timezone.utc)
    page.clock.install(time=start - timedelta(seconds=1))
    page.clock.pause_at(start)


# Exercise navigation, breeding, habitat and persistence on narrow and wide screens.
def check_game(browser, origin, width, height, mobile):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=mobile, is_mobile=mobile)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    install_test_clock(page)
    assert page.goto(origin).ok

    progress = page.locator("#level-progress")
    expect(progress).to_have_text("Level 1 · 0 / 52 XP")

    # The common wallet is reachable and closes without changing the screen.
    wallet = page.locator("#wallet")
    wallet.locator("summary").press("Enter")
    expect(wallet.get_by_role("listitem").filter(has_text="Whole time tokens: 1")).to_be_visible()
    expect(wallet.get_by_role("listitem").filter(has_text="Diamonds: 0")).to_be_visible()
    wallet.locator("summary").press("Enter")

    menu = page.get_by_role("navigation", name="Main menu")
    buttons = menu.get_by_role("button")
    expect(buttons).to_have_count(14)
    assert buttons.evaluate_all("(items) => new Set(items.map(item => item.offsetTop)).size") == 2
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    # Every object menu item points to its own registered screen.
    object_buttons = menu.locator("button[data-island-object]")
    expect(object_buttons).to_have_count(13)
    assert object_buttons.evaluate_all("""(controls) => {
      const keys = controls.map(control => control.dataset.islandObject);
      return new Set(keys).size === controls.length && controls.every(control => {
        const screen = document.getElementById(control.getAttribute('aria-controls'));
        return screen?.dataset.islandObject === control.dataset.islandObject;
      });
    }""")
    island_locations = page.get_by_role("navigation", name="Island locations")
    for name, key in (("Love House", "breeding"), ("Habitat", "habitat")):
        marker = island_locations.get_by_role("button", name=name)
        expect(marker).to_have_attribute("data-island-object", key)
        marker.press("Enter")
        expect(menu.locator(f'button[data-island-object="{key}"]')).to_have_attribute("aria-current", "page")
        page.get_by_role("button", name="Back to island").press("Enter")
        expect(marker).to_be_focused()

    habitat_marker = island_locations.get_by_role("button", name="Habitat")
    if mobile:
        habitat_marker.tap()
        page.set_viewport_size({"width": height, "height": width})
        expect(page.locator("#habitat-title")).to_be_focused()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        page.get_by_role("button", name="Back to island").tap()
        expect(habitat_marker).to_be_focused()
        page.set_viewport_size({"width": width, "height": height})

    for button in buttons.all():
        target = button.get_attribute("aria-controls")
        button.press("Enter")
        expect(button).to_have_attribute("aria-current", "page")
        expect(page.locator(f"#{target}")).to_be_visible()
        expect(page.locator("[data-screen]:visible")).to_have_count(1)

    # Keep both future buildings directly reachable and preserve their return paths.
    menu.get_by_role("button", name="Time Breaker").press("Enter")
    expect(page.get_by_role("heading", name="Time Breaker")).to_be_focused()
    page.get_by_role("button", name="Open incubator").press("Enter")
    expect(page.locator("#incubator")).to_be_visible()
    menu.get_by_role("button", name="Cosmic Crater").press("Enter")
    expect(page.get_by_role("heading", name="Cosmic egg slot")).to_be_visible()
    page.get_by_role("button", name="Back to island").press("Enter")
    expect(page.locator("#island-title")).to_be_focused()

    breeding = menu.get_by_role("button", name="Breeding")
    breeding.press("Enter")
    page.get_by_label("First parent").select_option(label="Plamenko")
    second_parent = page.get_by_label("Second parent")
    second_parent.select_option(label="Plamenko")
    start = page.get_by_role("button", name="Start breeding")
    start.press("Enter")
    expect(page.locator("#status")).to_have_text("Choose two different snails from your collection.")
    expect(page.locator("#balance")).to_have_text("750 sliz")
    second_parent.select_option(label="Kapljica")
    start.press("Enter")
    expect(page.locator("#incubator-title")).to_be_focused()
    expect(page.locator("#incubator")).to_have_text("Hatches in 5 s.")

    page.reload()
    expect(page.locator("#balance")).to_have_text("0 sliz")
    breeding.press("Enter")
    page.clock.fast_forward(2100)
    expect(page.locator("#incubator")).to_have_text("Hatches in 3 s.")
    page.clock.fast_forward(3000)
    page.get_by_role("button", name="Hatch egg").press("Enter")
    expect(page.locator("#collection-title")).to_be_focused()
    expect(page.locator("#collection").get_by_text("Parko", exact=True)).to_have_count(1)

    expect(progress).to_have_text("Level 1 · 40 / 52 XP")

    habitat = menu.get_by_role("button", name="Habitat")
    if mobile:
        habitat.tap()
    else:
        habitat.click()
    page.get_by_role("button", name="Place Parko").click()
    expect(page.locator("#habitat-rate")).to_have_text("15 sliz/s")
    page.clock.fast_forward(2100)
    page.get_by_role("button", name="Collect sliz").click()
    balance = page.locator("#balance")
    collected = int(balance.inner_text().split()[0])
    assert 31 <= collected < 100
    page.reload()
    expect(balance).to_have_text(f"{collected} sliz")
    # Earn the shop price through production, then buy and hatch a second egg.
    shop = menu.get_by_role("button", name="Shop")
    shop.click()
    expect(page.get_by_role("heading", name="Basic Egg")).to_be_visible()
    expect(page.locator("#shop-offers")).to_contain_text("100 sliz · Level 1")
    expect(page.locator("#shop-offers")).to_contain_text("500 sliz · Level 1")
    expect(page.get_by_role("button", name="Buy Spotted Egg")).to_be_disabled()
    expect(page.locator("#shop-spotted-reason")).to_have_text("Requires player Level 8.")
    expect(page.get_by_role("button", name="Buy Basic Egg")).to_be_disabled()
    expect(page.locator("#shop-basic-reason")).to_have_text("Not enough sliz.")
    page.clock.fast_forward(7000)
    habitat.click()
    page.get_by_role("button", name="Collect sliz").click()
    before = int(balance.inner_text().split()[0])
    assert before >= 100
    shop.click()
    page.get_by_role("button", name="Buy Basic Egg").press("Enter")
    expect(page.locator("#incubator-title")).to_be_focused()
    expect(balance).to_have_text(f"{before - 100} sliz")
    shop.click()
    expect(page.get_by_role("button", name="Buy Basic Egg")).to_be_disabled()
    expect(page.locator("#shop-basic-reason")).to_have_text("The incubator is occupied.")
    expect(balance).to_have_text(f"{before - 100} sliz")
    page.reload()
    breeding.click()
    expect(page.get_by_role("button", name="Hatch egg")).to_be_hidden()
    expect(page.locator("#incubator")).to_have_text("Hatches in 30 s.")
    page.clock.fast_forward(30100)
    page.get_by_role("button", name="Hatch egg").press("Enter")
    expect(page.locator("#collection").get_by_text("Twig-Tail", exact=True)).to_have_count(1)
    expect(progress).to_have_text("Level 2 · 8 / 74 XP")
    page.reload()
    expect(progress).to_have_text("Level 2 · 8 / 74 XP")
    menu.get_by_role("button", name="Collection").click()
    expect(page.locator("#collection").get_by_text("Twig-Tail", exact=True)).to_have_count(1)
    expect(balance).to_have_text(f"{before - 100} sliz")
    # Breed a newly hatched shop snail with Parko after earning the breeding cost.
    habitat.click()
    page.clock.fast_forward(51000)
    page.get_by_role("button", name="Collect sliz").click()
    breeding.click()
    page.get_by_label("First parent").select_option(label="Parko")
    second_parent.select_option(label="Twig-Tail")
    start.press("Enter")
    expect(page.locator("#incubator")).to_have_text("Hatches in 60 s.")
    page.reload()
    breeding.click()
    page.clock.fast_forward(60100)
    page.get_by_role("button", name="Hatch egg").press("Enter")
    expect(page.locator("#collection").get_by_text("Leaf-Shell", exact=True)).to_have_count(1)
    breeding.click()
    if mobile:
        columns = page.locator("#breeding-screen .island").evaluate(
            "(layout) => getComputedStyle(layout).gridTemplateColumns.split(' ').length"
        )
        assert columns == (2 if width > height else 1)
    expect(page.get_by_label("First parent").locator("option", has_text="Leaf-Shell")).to_have_count(1)
    # Use a newly hatched snail in training and resume the run after reloading.
    racetrack = menu.get_by_role("button", name="Racetrack")
    racetrack.click()
    training = page.get_by_role("button", name="Start training")
    training.press("Enter")
    expect(page.locator("#race-status")).to_have_text("Choose a snail from your collection.")
    race_entrant = page.get_by_label("Racing snail")
    selected_entrant = race_entrant.select_option(label="Leaf-Shell")[0]
    before_training = balance.inner_text()
    training.press("Enter")
    expect(page.locator("#races-title")).to_be_focused()
    expect(training).to_be_disabled()
    if mobile:
        # Rotate an active run without reloading or losing the selected snail.
        page.set_viewport_size({"width": height, "height": width})
        expect(page.locator("#races-screen")).to_be_visible()
        expect(race_entrant).to_have_value(selected_entrant)
        expect(page.locator("#race-result")).to_have_text("Leaf-Shell is racing.")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        page.set_viewport_size({"width": width, "height": height})
        expect(training).to_be_disabled()
    page.clock.fast_forward(4500)
    page.reload()
    racetrack.click()
    expect(page.locator("#race-result")).to_have_text("Leaf-Shell is racing.")
    expect(race_entrant).to_be_disabled()
    expect(race_entrant).to_have_value(selected_entrant)
    page.clock.fast_forward(5600)
    expect(page.locator("#race-result")).to_have_text("Leaf-Shell finished in 10 s.")
    expect(training).to_be_enabled()
    expect(race_entrant).to_be_enabled()
    expect(balance).to_have_text(before_training)
    page.reload()
    racetrack.click()
    expect(page.locator("#race-result")).to_have_text("Leaf-Shell finished in 10 s.")
    # A saved Arena turn resumes with the same health and energy.
    arena = menu.get_by_role("button", name="Arena")
    arena.click()
    duel = page.get_by_role("button", name="Start duel")
    duel.press("Enter")
    expect(page.locator("#arena-status")).to_have_text("Choose a snail from your collection.")
    duel_entrant = page.get_by_label("Dueling snail")
    selected_duelist = duel_entrant.select_option(label="Leaf-Shell")[0]
    duel.press("Enter")
    expect(page.locator("#arena-title")).to_be_focused()
    trail = page.get_by_role("button", name="Trail", exact=True)
    trail.click()
    expect(page.locator("#arena-status")).to_have_text("Trail needs 3 energy.")
    page.get_by_role("button", name="Guard", exact=True).click()
    page.reload()
    arena.click()
    expect(page.locator("#arena-stats")).to_have_text("Leaf-Shell: 33 HP · Opponent: 34 HP · Energy: 1/3")
    expect(duel_entrant).to_be_disabled()
    expect(duel_entrant).to_have_value(selected_duelist)
    if mobile:
        page.set_viewport_size({"width": height, "height": width})
        expect(duel).to_be_disabled()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    attack = page.get_by_role("button", name="Attack", exact=True)
    attack.click()
    attack.click()
    trail.press("Enter")
    expect(page.locator("#arena-result")).to_have_text("Training won.")
    expect(duel_entrant).to_be_enabled()
    expect(page.locator("#arena-title")).to_be_focused()
    expect(balance).to_have_text(before_training)
    # A local exhibition records placement and XP without changing sliz.
    exhibition = menu.get_by_role("button", name="Snail Show")
    exhibition.click()
    enter = page.get_by_role("button", name="Enter exhibition")
    enter.press("Enter")
    expect(page.locator("#show-status")).to_have_text("Choose a snail from your collection.")
    page.get_by_label("Show snail").select_option(label="Twig-Tail")
    expect(page.locator("#show-preview")).to_have_text("Base beauty: 5")
    enter.press("Enter")
    expect(page.locator("#show-result")).to_have_text("Last entry: Twig-Tail · Score: 5 · Place: 4/4")
    expect(page.locator("#show-rewards")).to_have_text("Reward: 0 diamonds · 0 stardust · 3 XP")
    page.reload()
    exhibition.click()
    expect(page.locator("#show-result")).to_have_text("Last entry: Twig-Tail · Score: 5 · Place: 4/4")
    expect(page.locator("#show-rewards")).to_have_text("Reward: 0 diamonds · 0 stardust · 3 XP")
    expect(balance).to_have_text(before_training)
    assert not errors, errors
    page.close()


# Hold the old countdown callback until a new egg owns the incubator.
def check_incubator_timer(browser, origin):
    page = browser.new_page()
    page.add_init_script("""
      window.simulatedTime = 0;
      performance.now = () => window.simulatedTime;
      sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
        schema: 6,
        game: {sliz: 1600, collection: ['Plamenko', 'Kapljica', 'Parko'],
          egg: null, habitat: {lastAt: Date.now() - 5000, reserveUnits: 0}}
      }));
    """)
    page.goto(origin)
    page.evaluate("""() => {
      window.pendingIncubatorTicks = new Map();
      window.nextTickId = 0;
      window.setTimeout = callback => {
        const id = ++window.nextTickId;
        window.pendingIncubatorTicks.set(id, callback);
        return id;
      };
      window.clearTimeout = id => window.pendingIncubatorTicks.delete(id);
    }""")

    menu = page.get_by_role("navigation", name="Main menu")
    breeding = menu.get_by_role("button", name="Breeding")
    breeding.click()
    page.get_by_label("First parent").select_option(label="Plamenko")
    page.get_by_label("Second parent").select_option(label="Kapljica")
    start = page.get_by_role("button", name="Start breeding")
    start.click()
    page.evaluate("""() => {
      window.oldTick = [...window.pendingIncubatorTicks.values()][0];
      window.simulatedTime = 5100;
    }""")
    menu.get_by_role("button", name="Habitat").click()
    page.get_by_role("button", name="Collect sliz").click()
    breeding.click()
    page.get_by_role("button", name="Hatch egg").click()
    assert page.evaluate("window.pendingIncubatorTicks.size") == 0

    breeding.click()
    start.click()
    charged = page.locator("#balance").inner_text()
    page.evaluate("window.oldTick()")
    assert page.evaluate("window.pendingIncubatorTicks.size") == 1
    expect(page.locator("#balance")).to_have_text(charged)
    expect(page.locator("#incubator")).to_have_text("Hatches in 5 s.")
    page.close()


# Buy both egg tiers and verify token spending and reload in the browser.
def check_shop_tokens(browser, origin):
    for width, height, token, remaining in ((320, 650, "half", 50), (650, 320, "whole", 30)):
        page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=True, has_touch=True)
        install_test_clock(page)
        page.goto(origin)
        page.evaluate("""() => sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
          schema: 6, game: {sliz: 1000, collection: ['Plamenko', 'Kapljica', 'Parko', 'Twig-Tail'],
            egg: null, habitat: {lastAt: Date.now(), reserveUnits: 0}}
        }))""")
        page.reload()
        menu = page.get_by_role("navigation", name="Main menu")
        menu.get_by_role("button", name="Time Breaker").tap()
        expect(page.locator("#time-token-inventory")).to_have_text("Whole tokens: 1 · Half tokens: 0")
        if token == "half":
            page.get_by_role("button", name="Split whole token").tap()
            expect(page.locator("#time-token-inventory")).to_have_text("Whole tokens: 0 · Half tokens: 2")
            page.locator("#wallet summary").press("Enter")
            expect(page.locator("#wallet-balances")).to_contain_text("Half time tokens: 2")
            page.locator("#wallet summary").press("Enter")
        page.get_by_role("button", name="Open incubator").tap()
        shortcut = page.get_by_role("button", name=f"Use {token} token")
        shortcut.tap()
        expect(page.locator("#incubator-token-status")).to_have_text("No egg is still incubating.")

        menu.get_by_role("button", name="Shop").tap()
        page.get_by_role("button", name="Buy Standard Egg").tap()
        expect(page.locator("#balance")).to_have_text("500 sliz")
        shortcut.tap()
        expect(page.locator("#incubator")).to_have_text(f"Hatches in {remaining} s.")
        page.reload()
        menu.get_by_role("button", name="Breeding").tap()
        expect(page.locator("#incubator")).to_have_text(f"Hatches in {remaining} s.")
        halves = 1 if token == "half" else 0
        expect(page.locator("#incubator-token-inventory")).to_have_text(f"Whole tokens: 0 · Half tokens: {halves}")
        page.clock.fast_forward(remaining * 1000 + 100)
        page.get_by_role("button", name="Hatch egg").tap()
        expect(page.locator("#collection").get_by_text("Spark-Shell", exact=True)).to_have_count(1)

        menu.get_by_role("button", name="Shop").tap()
        page.get_by_role("button", name="Buy Basic Egg").tap()
        expect(page.locator("#balance")).to_have_text("400 sliz")
        page.clock.fast_forward(30100)
        page.get_by_role("button", name="Hatch egg").tap()
        page.reload()
        menu.get_by_role("button", name="Collection").tap()
        expect(page.locator("#collection").get_by_text("Twig-Tail", exact=True)).to_have_count(2)
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        page.close()


# Instant incubation puts the next action under keyboard focus for either token.
def check_token_hatch_focus(browser, origin):
    for token, width, height in (("whole", 320, 650), ("half", 650, 320)):
        page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=True, has_touch=True)
        install_test_clock(page)
        page.goto(origin)
        menu = page.get_by_role("navigation", name="Main menu")
        if token == "half":
            menu.get_by_role("button", name="Time Breaker").press("Enter")
            page.get_by_role("button", name="Split whole token").press("Enter")
        menu.get_by_role("button", name="Breeding").press("Enter")
        page.get_by_label("First parent").select_option(label="Plamenko")
        page.get_by_label("Second parent").select_option(label="Kapljica")
        page.get_by_role("button", name="Start breeding").press("Enter")
        page.get_by_role("button", name=f"Use {token} token").press("Enter")
        hatch = page.get_by_role("button", name="Hatch egg")
        expect(hatch).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#collection-title")).to_be_focused()
        expect(page.locator("#collection").get_by_text("Parko", exact=True)).to_have_count(1)
        page.close()


# One expedition funds the last fragments for a crater egg while the regular slot stays independent.
def check_spaceport_crater(browser, origin):
    page = browser.new_page(viewport={"width": 650, "height": 320}, is_mobile=True, has_touch=True)
    install_test_clock(page)
    page.goto(origin)
    page.evaluate("""() => sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
      schema: 8, game: {sliz: 100, collection: ['Plamenko', 'Kapljica', 'Parko'],
        egg: null, habitat: {lastAt: Date.now(), reserveUnits: 0},
        timeTokens: {whole: 1, half: 0}, cosmicFragments: 67}
    }))""")
    page.reload()
    menu = page.get_by_role("navigation", name="Main menu")
    crater = menu.get_by_role("button", name="Cosmic Crater")
    spaceport = menu.get_by_role("button", name="Spaceport")
    crater.press("Enter")
    page.get_by_role("button", name="Place Cosmic Egg").press("Enter")
    expect(page.locator("#crater-status")).to_have_text("Not enough cosmic fragments.")

    spaceport.tap()
    page.get_by_label("Expedition snail").select_option(label="Kapljica")
    page.get_by_role("button", name="Launch expedition").press("Enter")
    expect(page.locator("#expeditions-title")).to_be_focused()
    page.reload()
    spaceport.tap()
    expect(page.get_by_label("Expedition snail")).to_have_value("1")
    expect(page.get_by_role("button", name="Claim fragments")).to_be_hidden()
    page.clock.fast_forward(86_400_100)
    page.get_by_role("button", name="Claim fragments").press("Enter")
    expect(page.locator("#spaceport-status")).to_have_text("Collected 3 cosmic fragments.")
    page.locator("#wallet summary").press("Enter")
    expect(page.locator("#wallet-balances")).to_contain_text("Cosmic fragments: 70")
    page.locator("#wallet summary").press("Enter")
    expect(page.get_by_role("button", name="Claim fragments")).to_be_hidden()

    menu.get_by_role("button", name="Shop").tap()
    page.get_by_role("button", name="Buy Basic Egg").tap()
    crater.tap()
    expect(page.locator("#cosmic-fragments")).to_have_text("Cosmic fragments: 70 / 70")
    page.get_by_role("button", name="Place Cosmic Egg").press("Enter")
    expect(page.locator("#crater-title")).to_be_focused()
    expect(page.locator("#cosmic-fragments")).to_have_text("Cosmic fragments: 0 / 70")
    expect(page.get_by_role("button", name="Hatch Cosmic Egg")).to_be_hidden()
    page.reload()
    page.clock.fast_forward(432_000_100)
    crater.tap()
    page.get_by_role("button", name="Hatch Cosmic Egg").press("Enter")
    expect(page.locator("#collection").get_by_text("Starfall-Infant", exact=True)).to_have_count(1)
    menu.get_by_role("button", name="Breeding").tap()
    page.get_by_role("button", name="Hatch egg", exact=True).press("Enter")
    expect(page.locator("#collection").get_by_text("Twig-Tail", exact=True)).to_have_count(1)
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.close()


# Cover the three audit findings with larger text, matching labels and an idle rollover.
def check_audit_regressions(browser, origin):
    page = browser.new_page(viewport={"width": 320, "height": 650}, is_mobile=True, has_touch=True)
    boundary = datetime.fromtimestamp(7 * 86400 * 2969 - 30, tz=timezone.utc)
    install_test_clock(page, boundary)
    page.goto(origin)
    page.evaluate("""() => {
      const now = Date.now();
      sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
        schema: 8, game: {sliz: 0, collection: ['Plamenko', 'Kapljica', 'Parko', 'Twig-Tail', 'Twig-Tail'],
          egg: null, habitat: {lastAt: now, reserveUnits: 0}, timeTokens: {whole: 1, half: 0},
          cosmicFragments: 6, spaceportClaims: {week: Math.floor(now / 604800000), count: 2}}
      }));
    }""")
    page.reload()
    page.evaluate("document.documentElement.style.fontSize = '32px'")
    menu = page.get_by_role("navigation", name="Main menu")
    for button in menu.get_by_role("button").all():
        screen = button.get_attribute("aria-controls")
        button.press("Enter")
        overflow = page.evaluate("""screen => {
          const width = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth === width) return null;
          const panel = document.getElementById(screen);
          return [...panel.querySelectorAll('*')].filter(node => {
            const bounds = node.getBoundingClientRect();
            return bounds.width && bounds.right > width;
          }).map(node => node.id || node.tagName);
        }""", screen)
        assert overflow is None, (screen, overflow)

    menu.get_by_role("button", name="Racetrack").press("Enter")
    page.get_by_label("Racing snail").select_option(label="Twig-Tail #2")
    page.get_by_role("button", name="Start training").press("Enter")
    expect(page.locator("#race-result")).to_have_text("Twig-Tail #2 is racing.")

    menu.get_by_role("button", name="Arena").press("Enter")
    page.get_by_label("Dueling snail").select_option(label="Twig-Tail #2")
    page.get_by_role("button", name="Start duel").press("Enter")
    expect(page.locator("#arena-stats")).to_contain_text("Twig-Tail #2: 40 HP")

    menu.get_by_role("button", name="Spaceport").press("Enter")
    weekly = page.locator("#expedition-weekly")
    expect(weekly).to_contain_text("2 / 2")
    page.clock.fast_forward(31_000)
    expect(weekly).to_contain_text("0 / 2")
    page.get_by_label("Expedition snail").select_option(label="Twig-Tail #2")
    page.get_by_role("button", name="Launch expedition").press("Enter")
    expect(page.locator("#expedition-progress")).to_contain_text("Twig-Tail #2 returns in")
    page.close()


# Build and occupy the second habitat across rotation and reload.
def check_habitat_construction(browser, origin):
    page = browser.new_page(viewport={"width": 320, "height": 650}, has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    install_test_clock(page)
    assert page.goto(origin).ok
    menu = page.get_by_role("navigation", name="Main menu")
    habitat = menu.get_by_role("button", name="Habitat")
    habitat.tap()
    build = page.get_by_role("button", name="Build Habitat 2")
    expect(build).to_be_disabled()
    page.evaluate("""sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
      schema: 11, game: {level: 4, xp: 0, sliz: 28000, timeTokens: {whole: 1, half: 0},
        collection: ['Plamenko', 'Kapljica', 'Parko', 'Parko'], egg: null,
        habitat: {lastAt: Date.now(), reserveUnits: 0}}
    }))""")
    page.reload()
    habitat.tap()
    expect(build).to_be_enabled()
    build.press("Enter")
    expect(build).to_be_hidden()
    expect(page.locator("#balance")).to_have_text("3000 sliz")
    expect(page.locator("#habitat-construction")).to_contain_text("0 / 3")
    page.set_viewport_size({"width": 650, "height": 320})
    expect(page.locator("#habitat-screen")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.get_by_role("button", name="Place Parko in Habitat 2").tap()
    expect(page.locator("#habitat-rate")).to_have_text("30 sliz/s")
    page.clock.fast_forward(2000)
    expect(page.locator("#habitat-reserve")).to_contain_text("60 / ")
    page.reload()
    habitat.tap()
    expect(page.locator("#habitat-construction")).to_contain_text("1 / 3")
    expect(page.locator("#habitat-rate")).to_have_text("30 sliz/s")
    expect(build).to_be_hidden()
    upgrade = page.get_by_role("button", name="Upgrade Habitat 1")
    expect(upgrade).to_be_enabled()
    upgrade.press("Enter")
    expect(page.locator("#balance")).to_have_text("0 sliz")
    expect(page.locator("#habitat-upgrade-details")).to_contain_text("1 / 6")
    expect(page.locator("#habitat-rate")).to_have_text("30.75 sliz/s")
    page.set_viewport_size({"width": 320, "height": 650})
    expect(page.locator("#habitat-screen")).to_be_visible()
    page.reload()
    habitat.tap()
    expect(upgrade).to_be_hidden()
    expect(page.locator("#habitat-upgrade-details")).to_contain_text("1 / 6")
    expect(page.locator("#habitat-rate")).to_have_text("30.75 sliz/s")
    assert not errors, errors
    page.close()


# Verify the real tier unlock, shared incubator and stored hatch reward.
def check_spotted_egg(browser, origin):
    page = browser.new_page(viewport={"width": 320, "height": 650}, is_mobile=True, has_touch=True)
    install_test_clock(page)
    assert page.goto(origin).ok
    page.evaluate("""sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
      schema: 13, game: {level: 8, xp: 0, sliz: 15000, timeTokens: {whole: 1, half: 0},
        collection: ['Plamenko', 'Kapljica', 'Parko'], egg: null,
        habitat: {lastAt: Date.now(), reserveUnits: 0}}
    }))""")
    page.reload()
    menu = page.get_by_role("navigation", name="Main menu")
    menu.get_by_role("button", name="Shop").tap()
    offers = page.locator("#shop-offers")
    expect(offers.locator("article")).to_have_count(9)
    expect(offers).to_contain_text("15,000 sliz · Level 8")
    expect(offers).to_contain_text("80,000,000 sliz + 1,500 diamonds · Level 44")
    expect(offers.get_by_text("Species are not available for this category yet.")).to_have_count(5)
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.set_viewport_size({"width": 650, "height": 320})
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    offers.get_by_role("button", name="Open Cosmic Crater").tap()
    expect(page.locator("#crater-screen")).to_be_visible()
    menu.get_by_role("button", name="Shop").tap()
    page.get_by_role("button", name="Buy Spotted Egg").tap()
    expect(page.locator("#balance")).to_have_text("0 sliz")
    expect(page.locator("#incubator")).to_have_text("Hatches in 300 s.")
    page.reload()
    menu.get_by_role("button", name="Breeding").tap()
    page.clock.fast_forward(299_000)
    expect(page.locator("#incubator")).to_have_text("Hatches in 1 s.")
    page.clock.fast_forward(1000)
    page.get_by_role("button", name="Hatch egg").tap()
    expect(page.locator("#collection").get_by_text("Speckle-Shell", exact=True)).to_have_count(1)
    page.reload()
    expect(page.locator("#level-progress")).to_contain_text("Level 8 · 80 /")
    page.close()



# Keep unchanged cards and collection nodes, and stop hidden reservoir updates.
def check_view_lifecycle(browser, origin):
    page = browser.new_page(viewport={"width": 1200, "height": 700})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    install_test_clock(page)
    assert page.goto(origin).ok
    page.evaluate("""sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
      schema: 13, game: {level: 1, xp: 40, sliz: 1000, timeTokens: {whole: 1, half: 0},
        collection: ['Plamenko', 'Kapljica', 'Parko'], egg: null,
        habitat: {lastAt: Date.now(), reserveUnits: 0}}
    }))""")
    page.reload()
    expect(page.locator("#balance")).to_have_text("1000 sliz")
    menu = page.get_by_role("navigation", name="Main menu")
    habitat = menu.get_by_role("button", name="Habitat")
    shop = menu.get_by_role("button", name="Shop")
    arena = menu.get_by_role("button", name="Arena")
    reserve = page.locator("#habitat-reserve")

    # Instrument only this diagnostic test, after loading the isolated save.
    page.evaluate("""() => {
      const set = window.setInterval.bind(window);
      const clear = window.clearInterval.bind(window);
      const active = new Set();
      window.setInterval = (fn, delay, ...args) => {
        const id = set(fn, delay, ...args);
        if (delay === 1000) active.add(id);
        return id;
      };
      window.clearInterval = id => { active.delete(id); return clear(id); };
      window.reservoirProbe = {active};
      const targets = [
        '#collection', '#shop-offers', '#shop-availability',
        '#race-progress', '#arena-result', '#crater-progress', '#expedition-progress',
        '#show-preview', '#time-token-inventory', '#incubator-token-inventory',
      ];
      window.viewProbe = targets.map(selector => {
        const node = document.querySelector(selector);
        const records = [];
        const observer = new MutationObserver(items => records.push(...items));
        observer.observe(node, {subtree: true, childList: true, attributes: true, characterData: true});
        return {node, first: node.firstElementChild, records, observer};
      });
    }""")
    habitat.click()
    assert page.evaluate("reservoirProbe.active.size") == 1
    page.clock.fast_forward(2100)
    before = reserve.inner_text()
    assert int(before.split(" / ")[0].replace(",", "")) >= 30
    page.get_by_role("button", name="Collect sliz").click()
    collected_balance = int(page.locator("#balance").inner_text().split()[0])
    assert 1030 <= collected_balance < 1100
    assert page.evaluate("""() => viewProbe.every(p =>
      p.records.length + p.observer.takeRecords().length === 0
      && p.node.firstElementChild === p.first)""")
    shop.click()
    expect(page.get_by_role("button", name="Buy Basic Egg")).to_be_enabled()
    assert page.evaluate("reservoirProbe.active.size") == 0
    frozen = reserve.inner_text()
    page.clock.fast_forward(4100)
    assert reserve.inner_text() == frozen
    habitat.click()
    assert int(reserve.inner_text().split(" / ")[0].replace(",", "")) >= 60
    assert page.evaluate("reservoirProbe.active.size") == 1
    for _ in range(5):
        arena.click()
        assert page.evaluate("reservoirProbe.active.size") == 0
        habitat.click()
        assert page.evaluate("reservoirProbe.active.size") == 1
    # Simulate lifecycle events separately from physical tab visibility.
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pagehide'))")
    assert page.evaluate("reservoirProbe.active.size") == 0
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow'))")
    assert page.evaluate("reservoirProbe.active.size") == 1
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow'))")
    assert page.evaluate("reservoirProbe.active.size") == 1
    shop.click()
    page.get_by_role("button", name="Buy Basic Egg").click()
    shop.click()
    expect(page.get_by_role("button", name="Buy Basic Egg")).to_be_disabled()
    expect(page.locator("#shop-basic-reason")).to_have_text("The incubator is occupied.")
    assert page.evaluate("viewProbe[1].records.length + viewProbe[1].observer.takeRecords().length > 0")
    menu.get_by_role("button", name="Breeding").click()
    page.clock.fast_forward(30100)
    page.get_by_role("button", name="Hatch egg").click()
    expect(page.locator("#collection").get_by_text("Twig-Tail", exact=True)).to_have_count(1)
    assert page.evaluate("viewProbe[0].records.length + viewProbe[0].observer.takeRecords().length > 0")
    assert page.evaluate("viewProbe[0].node.firstElementChild === viewProbe[0].first")
    page.reload()
    expect(page.locator("#balance")).to_have_text(f"{collected_balance - 100} sliz")
    habitat.click()
    assert int(reserve.inner_text().split(" / ")[0].replace(",", "")) > 0
    assert not errors, errors
    page.close()



# Timed views stop periodic work when hidden and catch up from the shared clock.
def check_timed_view_lifecycle(browser, origin):
    page = browser.new_page(viewport={"width": 650, "height": 320}, is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    install_test_clock(page)
    assert page.goto(origin).ok
    page.evaluate("""sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
      schema: 13, game: {level: 1, xp: 40, sliz: 1000, timeTokens: {whole: 1, half: 0},
        collection: ['Plamenko', 'Kapljica', 'Parko'], egg: null, cosmicFragments: 70,
        habitat: {lastAt: Date.now(), reserveUnits: 0}}
    }))""")
    page.reload()
    menu = page.get_by_role("navigation", name="Main menu")
    breeding = menu.get_by_role("button", name="Breeding")
    race = menu.get_by_role("button", name="Racetrack")
    arena = menu.get_by_role("button", name="Arena")
    crater = menu.get_by_role("button", name="Cosmic Crater")
    expedition = menu.get_by_role("button", name="Spaceport")
    breeding.tap()
    page.get_by_label("First parent").select_option(label="Plamenko")
    page.get_by_label("Second parent").select_option(label="Kapljica")
    page.get_by_role("button", name="Start breeding").tap()
    race.tap()
    page.get_by_label("Racing snail").select_option(label="Parko")
    page.get_by_role("button", name="Start training").tap()
    arena.tap()
    egg_before = page.locator("#incubator").inner_text()
    race_before = page.locator("#race-progress").evaluate("(node) => node.value")
    page.clock.fast_forward(11000)
    assert page.locator("#incubator").inner_text() == egg_before
    assert page.locator("#race-progress").evaluate("(node) => node.value") == race_before
    race.tap()
    expect(page.locator("#race-result")).to_have_text("Parko finished in 10 s.")
    expect(page.get_by_role("button", name="Start training")).to_be_enabled()
    breeding.tap()
    expect(page.locator("#incubator")).to_have_text("The egg is ready to hatch.")
    page.evaluate("""() => {
      window.appendProbe = {
        first: document.querySelector('#collection li'),
        raceOption: document.querySelector('#race-entrant option[value="2"]'),
        parentOption: document.querySelector('[name="first"] option[value="0"]'),
      };
    }""")
    page.get_by_role("button", name="Hatch egg", exact=True).tap()
    expect(page.locator("#collection").get_by_text("Parko", exact=True)).to_have_count(2)
    assert page.evaluate("""() =>
      appendProbe.first === document.querySelector('#collection li')
      && appendProbe.raceOption === document.querySelector('#race-entrant option[value="2"]')
      && appendProbe.parentOption === document.querySelector('[name="first"] option[value="0"]')""")
    expect(page.locator('#race-entrant option[value="3"]')).to_have_text("Parko #2")
    assert page.locator("#race-entrant").input_value() == "2"
    assert page.locator('[name="first"]').input_value() == "0"
    expect(page.locator("#balance")).to_have_text("250 sliz")

    crater.tap()
    page.get_by_role("button", name="Place Cosmic Egg").tap()
    expedition.tap()
    page.get_by_label("Expedition snail").select_option(label="Kapljica")
    page.get_by_role("button", name="Launch expedition").tap()
    crater_before = page.locator("#crater-progress").inner_text()
    expedition_before = page.locator("#expedition-progress").inner_text()
    # A countdown advances without rewriting the unchanged controls or weekly label.
    page.evaluate("""() => {
      const selectors = ['#expedition-weekly', '#launch-expedition', '#claim-expedition', '#expedition-entrant'];
      window.staticViewProbe = selectors.map(selector => {
        const records = [];
        const observer = new MutationObserver(items => records.push(...items));
        const target = document.querySelector(selector);
        if (!target) throw new Error('Missing countdown observation target: ' + selector);
        observer.observe(target, {
          subtree: true, childList: true, attributes: true, characterData: true,
        });
        return {records, observer};
      });
    }""")
    page.clock.fast_forward(2100)
    assert page.locator("#crater-progress").inner_text() == crater_before
    assert page.locator("#expedition-progress").inner_text() != expedition_before
    assert page.evaluate("""() => staticViewProbe.every(p =>
      p.records.length + p.observer.takeRecords().length === 0)""")
    arena.tap()
    expedition_before = page.locator("#expedition-progress").inner_text()
    page.clock.fast_forward(86400100)
    assert page.locator("#expedition-progress").inner_text() == expedition_before
    expedition.tap()
    expect(page.locator("#expedition-progress")).to_have_text("Kapljica has returned from Solar Core.")
    page.get_by_role("button", name="Claim fragments").tap()
    expect(page.get_by_role("button", name="Claim fragments")).to_be_hidden()
    crater.tap()
    expect(page.get_by_role("button", name="Hatch Cosmic Egg")).to_be_hidden()
    arena.tap()
    page.clock.fast_forward(432000000)
    crater.tap()
    page.get_by_role("button", name="Hatch Cosmic Egg").tap()
    expect(page.locator("#collection").get_by_text("Starfall-Infant", exact=True)).to_have_count(1)
    page.reload()
    expect(page.locator("#balance")).to_have_text("250 sliz")
    expedition.tap()
    expect(page.get_by_role("button", name="Claim fragments")).to_be_hidden()
    assert not errors, errors
    page.close()



# A show level-up must unlock the other screens without a reload or unrelated action.
def check_show_level_dependencies(browser, origin):
    failures = []
    for level, xp, balance, screen, control in (
        (7, 183, 15000, "Shop", "#shop-offers button[aria-describedby='shop-spotted-reason']"),
        (1, 51, 3000, "Habitat", "#upgrade-habitat"),
    ):
        page = browser.new_page(viewport={"width": 1200, "height": 700})
        install_test_clock(page)
        assert page.goto(origin).ok
        page.evaluate("""fixture => sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
          schema: 13, game: {level: fixture.level, xp: fixture.xp, sliz: fixture.balance,
            collection: ['Plamenko', 'Kapljica', 'Parko'], egg: null,
            timeTokens: {whole: 1, half: 0}, habitat: {lastAt: Date.now(), reserveUnits: 0}}
        }))""", {"level": level, "xp": xp, "balance": balance})
        page.reload()
        menu = page.get_by_role("navigation", name="Main menu")
        menu.get_by_role("button", name=screen).click()
        target = page.locator(control)
        expect(target).to_be_visible()
        expect(target).to_be_disabled()
        menu.get_by_role("button", name="Snail Show").click()
        page.get_by_label("Show snail").select_option(label="Parko")
        page.get_by_role("button", name="Enter exhibition").click()
        expect(page.locator("#show-rewards")).to_have_text("Reward: 0 diamonds · 0 stardust · 3 XP")
        expect(page.locator("#level-progress")).to_contain_text(f"Level {level + 1} · 2 /" if level == 1 else "Level 8 · 2 /")
        expect(page.locator("#balance")).to_have_text(f"{balance} sliz")
        menu.get_by_role("button", name=screen).click()
        if not target.is_enabled():
            failures.append(f"{screen}: still disabled after reaching Level {level + 1}")
        # Reload is the positive control: same persisted state must permit the action.
        page.reload()
        menu.get_by_role("button", name=screen).click()
        expect(target).to_be_enabled()
        page.close()
    assert not failures, failures



# Rejected purchase feedback survives an unrelated balance change and clears when resolved.
def check_shop_feedback_lifecycle(browser, origin):
    page = browser.new_page(viewport={"width": 1200, "height": 700})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    install_test_clock(page)
    assert page.goto(origin).ok
    page.evaluate("""sessionStorage.setItem('snail-city:test2:prototype', JSON.stringify({
      schema: 13, game: {level: 1, xp: 40, sliz: 1000, timeTokens: {whole: 1, half: 0},
        collection: ['Plamenko', 'Kapljica', 'Parko'],
        egg: {source: 'shop', offerId: 'basic', readyAt: Date.now() + 30000},
        habitat: {lastAt: Date.now(), reserveUnits: 0}}
    }))""")
    page.reload()
    menu = page.get_by_role("navigation", name="Main menu")
    menu.get_by_role("button", name="Shop").click()
    button = page.get_by_role("button", name="Buy Basic Egg")
    expect(button).to_be_disabled()
    # A synthetic stale intent exercises the domain even though the native control is disabled.
    before = page.evaluate("sessionStorage.getItem('snail-city:test2:prototype')")
    button.dispatch_event("click")
    expect(page.locator("#shop-status")).to_have_text("The incubator is occupied.")
    assert page.evaluate("sessionStorage.getItem('snail-city:test2:prototype')") == before
    menu.get_by_role("button", name="Habitat").click()
    page.clock.fast_forward(2100)
    page.get_by_role("button", name="Collect sliz").click()
    assert int(page.locator("#balance").inner_text().split()[0]) >= 1030
    menu.get_by_role("button", name="Shop").click()
    expect(page.locator("#shop-status")).to_have_text("The incubator is occupied.")
    expect(button).to_be_disabled()
    # Shared CSS tokens must retain the original computed colors.
    assert page.locator("#shop-screen").evaluate("(node) => getComputedStyle(node).backgroundColor") == "rgb(32, 55, 43)"
    assert page.locator("#shop-screen").evaluate("(node) => getComputedStyle(node).borderTopColor") == "rgb(114, 144, 121)"
    menu.get_by_role("button", name="Breeding").click()
    page.clock.fast_forward(30100)
    page.get_by_role("button", name="Hatch egg", exact=True).click()
    menu.get_by_role("button", name="Shop").click()
    expect(page.locator("#shop-status")).to_have_text("")
    expect(button).to_be_enabled()
    assert not errors, errors
    page.close()



# Check the mounted DOM and CSSOM, not only the static markup.
def check_shared_structure(browser, origin):
    page = browser.new_page(viewport={"width": 1200, "height": 700})
    assert page.goto(origin).ok
    expect(page.get_by_role("navigation", name="Main menu").get_by_role("button", name="Shop")).to_be_visible()
    violations = page.evaluate("""() => {
      const errors = [];
      const ids = new Set();
      for (const node of document.querySelectorAll('[id]')) {
        if (ids.has(node.id)) errors.push('duplicate ID: ' + node.id);
        ids.add(node.id);
      }
      for (const node of document.querySelectorAll('*')) {
        if ([...node.attributes].some(attribute => attribute.name.startsWith('on'))) errors.push('inline event handler: ' + node.tagName);
      }
      for (const button of document.querySelectorAll('[data-open-screen]')) {
        const target = button.dataset.openScreen;
        if (button.getAttribute('aria-controls') !== target || !document.getElementById(target)?.hasAttribute('data-screen')) {
          errors.push('invalid navigation target: ' + target);
        }
      }
      const selectors = new Map();
      function inspect(rules, context = '') {
        for (const rule of rules) {
          if (rule instanceof CSSStyleRule) {
            const key = context + '|' + rule.selectorText;
            if (selectors.has(key)) errors.push('duplicate selector in context: ' + key);
            selectors.set(key, true);
          } else if (rule.cssRules) {
            inspect(rule.cssRules, context + '/' + (rule.conditionText ?? rule.cssText.split('{')[0]));
          }
        }
      }
      for (const sheet of document.styleSheets) inspect(sheet.cssRules);
      return errors;
    }""")
    assert not violations, violations
    # The separate information pages share the same original presentation.
    for filename in ("privacy.html", "delete-account.html"):
        assert page.goto(origin.rstrip("/") + "/" + filename).ok
        expect(page.locator("h1")).to_be_visible()
        assert page.locator("body").evaluate("(node) => getComputedStyle(node).maxWidth") == "790px"
        assert page.locator("body").evaluate("(node) => getComputedStyle(node).color") == "rgb(39, 48, 59)"
        assert page.locator("body").evaluate("(node) => getComputedStyle(node).fontSize") == "16px"
        assert page.evaluate("() => [...document.styleSheets].some(sheet => sheet.href?.endsWith('/src/ui/legal.css'))")
        # Retired cloud/account copy stays in source comments, never in the rendered page.
        visible = page.locator("body").inner_text()
        assert "Cloud backup is optional" not in visible
        assert "Settings → Cloud copy" not in visible
        # Preserve the suspended implementation text in HTML source only.
        source_html = page.content()
        assert "<!-- ARCHIVED FOR FUTURE IMPLEMENTATION (2026-12-17):" in source_html
        if filename == "privacy.html":
            assert "Cloud backup is optional" in source_html
            assert "Updated: December 17, 2026." in visible
        else:
            assert "Settings → Cloud copy" in source_html
        if filename == "privacy.html":
            assert "sessionStorage" in visible
            expect(page.get_by_role("link", name="data deletion instructions")).to_have_attribute("href", "./delete-account.html")
        else:
            assert "does not provide an in-game deletion control" in visible
            expect(page.get_by_role("link", name="Privacy Policy")).to_have_attribute("href", "./privacy.html")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        origin = os.environ.get("SNAIL_TEST_URL", "http://127.0.0.1:3000/")
        for width, height, mobile in ((320, 650, True), (650, 320, True), (1200, 700, False)):
            check_game(browser, origin, width, height, mobile)
            print(f"Chromium smoke test passed at {width} × {height} px.")
        check_incubator_timer(browser, origin)
        print("Incubator timer regression passed.")
        check_shop_tokens(browser, origin)
        print("Shop offers and time token regression passed.")
        check_token_hatch_focus(browser, origin)
        print("Token hatch keyboard focus regression passed.")
        check_spaceport_crater(browser, origin)
        print("Spaceport and Cosmic Crater regression passed.")
        check_audit_regressions(browser, origin)
        print("Text sizing, entrant labels and idle weekly rollover regressions passed.")
        check_habitat_construction(browser, origin)
        print("Habitat construction, upgrade, rotation and reload regression passed.")
        check_spotted_egg(browser, origin)
        print("Spotted Egg unlock, incubation and reload regression passed.")
        check_view_lifecycle(browser, origin)
        print("Controlled view updates, unrelated view isolation and reservoir lifecycle regression passed.")
        check_timed_view_lifecycle(browser, origin)
        print("Timed view visibility and catch-up regression passed.")
        check_show_level_dependencies(browser, origin)
        print("Show level-up cross-screen dependency regression passed.")
        check_shop_feedback_lifecycle(browser, origin)
        print("Shop feedback, rejected intent and shared CSS color regression passed.")
        check_shared_structure(browser, origin)
        print("Mounted DOM identity, navigation targets and contextual CSS selectors passed.")
