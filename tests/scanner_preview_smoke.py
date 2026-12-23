"""Chromium regression for the isolated Scanner LAB viewer (not the Python Core)."""

import hashlib
import json
import os
import struct
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


# A minimal real glTF 2.0 GLB is a browser control, not an anatomical test model.
def triangle_glb():
    positions = struct.pack("<9f", -0.5, -0.5, 0, 0.5, -0.5, 0, 0, 0.5, 0)
    indices = struct.pack("<3H", 0, 1, 2)
    binary = positions + indices
    document = {
        "asset": {"version": "2.0"},
        "buffers": [{"byteLength": len(binary)}],
        "bufferViews": [
            {"buffer": 0, "byteOffset": 0, "byteLength": len(positions)},
            {"buffer": 0, "byteOffset": len(positions), "byteLength": len(indices)},
        ],
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "count": 3, "type": "VEC3"},
            {"bufferView": 1, "componentType": 5123, "count": 3, "type": "SCALAR"},
        ],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0}, "indices": 1}]}],
        "nodes": [{"mesh": 0}],
        "scenes": [{"nodes": [0]}],
        "scene": 0,
    }
    encoded = json.dumps(document, separators=(",", ":")).encode("utf-8")
    encoded += b" " * (-len(encoded) % 4)
    binary += b"\x00" * (-len(binary) % 4)
    total = 12 + 8 + len(encoded) + 8 + len(binary)
    return (struct.pack("<III", 0x46546C67, 2, total)
            + struct.pack("<II", len(encoded), 0x4E4F534A) + encoded
            + struct.pack("<II", len(binary), 0x004E4942) + binary)


def open_viewer(browser, url):
    page = browser.new_page(viewport={"width": 1280, "height": 800}, accept_downloads=True)
    errors, outside = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: outside.append(request.url)
            if not request.url.startswith(url.split("/src/scanner-preview/")[0] + "/") else None)
    response = page.goto(url, wait_until="load", timeout=20000)
    assert response and response.ok, "Scanner preview route must load over HTTP"
    expect(page.locator("#status")).to_have_text("ČEKA GLB")
    assert page.evaluate("Boolean(document.querySelector('#gl').getContext('webgl2'))"), "WebGL2 unavailable"
    return page, errors, outside


def upload_and_read(page, name, content=None, path=None):
    if path:
        page.locator("#file").set_input_files(str(path))
    else:
        page.locator("#file").set_input_files(
            {"name": name, "mimeType": "model/gltf-binary", "buffer": content})
    expect(page.locator("#status")).to_have_text("GLB UČITAN", timeout=20000)
    expect(page.locator("#download")).to_be_enabled()
    with page.expect_download() as result:
        page.locator("#download").click()
    download = result.value
    assert download.suggested_filename == "snail-scanner-preview-inventory.json"
    with open(download.path(), encoding="utf-8") as source:
        return json.load(source)["source"]


def check_browser():
    url = (os.environ.get("SCANNER_PREVIEW_ORIGIN", "http://127.0.0.1:3000").rstrip("/")
           + "/src/scanner-preview/index.html")
    synthetic = triangle_glb()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page, errors, outside = open_viewer(browser, url)
        page.locator("#file").set_input_files(
            {"name": "invalid.glb", "mimeType": "model/gltf-binary", "buffer": b"not-a-GLB"})
        expect(page.locator("#status")).to_have_text("GREŠKA")
        expect(page.locator("#download")).to_be_disabled()
        page.reload(wait_until="load")
        inventory = upload_and_read(page, "synthetic-triangle.glb", content=synthetic)
        assert inventory["sha256"] == hashlib.sha256(synthetic).hexdigest()
        assert (inventory["meshes"], inventory["primitives"], inventory["triangles"]) == (1, 1, 1)
        assert inventory["vertices"] == 3
        # Verify actual WebGL output pixels, not only the WebGL2 context and UI state.
        # The viewer requests preserveDrawingBuffer, so this reads the drawn frame.
        samples = page.evaluate("""() => {
            const canvas = document.querySelector('#gl');
            const gl = canvas.getContext('webgl2');
            const pixel = new Uint8Array(4);
            return [[.50, .50], [.48, .52], [.52, .52], [.50, .42], [.50, .58]].map(([x, y]) => {
                gl.readPixels(Math.floor((canvas.width - 1) * x),
                              Math.floor((canvas.height - 1) * y),
                              1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
                return Array.from(pixel);
            });
        }""")
        assert any(max(sample[:3]) > 55 for sample in samples), (
            f"Synthetic GLB uploaded, but canvas shows only the dark clear color: {samples}"
        )
        print("SCANNER_PREVIEW_SYNTHETIC_PIXELS_PASS")
        for view in ("wire", "xray", "layer", "solid"):
            page.locator(f'[data-view="{view}"]').click()
            expect(page.locator(f'[data-view="{view}"]')).to_have_class("selected")
        page.locator("#clip").check()
        page.locator("#axis").select_option("1")
        page.locator("#front").click()
        page.locator("#side").click()
        page.locator("#top").click()
        page.locator("#reset").click()
        assert not errors, f"Browser exceptions: {errors}"
        assert not outside, f"Unexpected network request(s): {outside}"
        print("SCANNER_PREVIEW_SYNTHETIC_CHROMIUM_PASS")
        original = os.environ.get("SCANNER_ORIGINAL_GLB")
        if original:
            path = Path(original)
            content = path.read_bytes()
            assert hashlib.sha256(content).hexdigest() == (
                "75ada486f9b09e1aac65e631d710937e834403928d8b323bdae0587c350bf1d8"
            ), "Unexpected original GLB revision"
            inventory = upload_and_read(page, path.name, path=path)
            assert inventory["sha256"] == hashlib.sha256(content).hexdigest()
            assert (inventory["meshes"], inventory["primitives"], inventory["triangles"]) == (2, 3, 16405)
            assert not errors and not outside
            capture = os.environ.get("SCANNER_CAPTURE_DIR")
            if capture:
                Path(capture).mkdir(parents=True, exist_ok=True)
                page.screenshot(path=str(Path(capture) / "scanner-v27-real-glb.png"), full_page=True)
            print("SCANNER_PREVIEW_ORIGINAL_CHROMIUM_PASS", inventory["sha256"])
        else:
            print("SCANNER_PREVIEW_ORIGINAL_NOT_RUN (no local GLB provided)")
        browser.close()


if __name__ == "__main__":
    if os.environ.get("SCANNER_PREVIEW_GLBFIXTURE_SELFTEST") == "1":
        payload = triangle_glb()
        magic, version, total = struct.unpack_from("<III", payload)
        assert (magic, version, total) == (0x46546C67, 2, len(payload))
        print("SYNTHETIC_GLB_FIXTURE_PASS")
    else:
        check_browser()
