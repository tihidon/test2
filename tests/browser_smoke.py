import os

from playwright.sync_api import expect, sync_playwright


# Exercise navigation, breeding, habitat and persistence on narrow and wide screens.
def check_game(browser, origin, width):
    page = browser.new_page(viewport={"width": width, "height": 700}, has_touch=width == 320)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.clock.install()
    assert page.goto(origin).ok

    menu = page.get_by_role("navigation", name="Main menu")
    buttons = menu.get_by_role("button")
    expect(buttons).to_have_count(14)
    assert buttons.evaluate_all("(items) => new Set(items.map(item => item.offsetTop)).size") == 2
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    for button in buttons.all():
        target = button.get_attribute("aria-controls")
        button.press("Enter")
        expect(button).to_have_attribute("aria-current", "page")
        expect(page.locator(f"#{target}")).to_be_visible()
        expect(page.locator("[data-screen]:visible")).to_have_count(1)

    breeding = menu.get_by_role("button", name="Breeding")
    breeding.press("Enter")
    page.get_by_label("First parent").select_option("Plamenko")
    second_parent = page.get_by_label("Second parent")
    second_parent.select_option("Plamenko")
    start = page.get_by_role("button", name="Start breeding")
    start.press("Enter")
    expect(page.locator("#status")).to_have_text("Choose Plamenko and Kapljica.")
    expect(page.locator("#balance")).to_have_text("750 sliz")
    second_parent.select_option("Kapljica")
    start.press("Enter")
    expect(page.locator("#incubator-title")).to_be_focused()

    page.reload()
    expect(page.locator("#balance")).to_have_text("0 sliz")
    breeding.press("Enter")
    page.clock.fast_forward(5100)
    page.get_by_role("button", name="Hatch egg").press("Enter")
    expect(page.locator("#collection-title")).to_be_focused()
    expect(page.locator("#collection").get_by_text("Parko", exact=True)).to_have_count(1)

    habitat = menu.get_by_role("button", name="Habitat")
    if width == 320:
        habitat.tap()
    else:
        habitat.click()
    page.get_by_role("button", name="Place Parko").click()
    page.clock.fast_forward(2100)
    page.get_by_role("button", name="Collect sliz").click()
    page.reload()
    expect(page.locator("#balance")).to_have_text("1 sliz")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        origin = os.environ.get("SNAIL_TEST_URL", "http://127.0.0.1:3000/")
        for width in (320, 1200):
            check_game(browser, origin, width)
            print(f"Chromium smoke test passed at {width} px.")
