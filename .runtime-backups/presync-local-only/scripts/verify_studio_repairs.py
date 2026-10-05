"""Browser verification against the dedicated local test server."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel='msedge')
    try:
        page = browser.new_page(reduced_motion='reduce')
        errors = []
        requests = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        def reply(route):
            requests.append(route.request.post_data_json)
            route.fulfill(content_type='text/event-stream', body=
                'data: {"type":"token","chunk":"Verified answer"}\n\n'
                'data: {"type":"done","citations":[]}\n\n')
        page.route('**/chat', reply)
        page.goto(os.environ.get('M1_VERIFY_URL', 'http://127.0.0.1:8093'))
        page.wait_for_load_state('networkidle')
        page.locator('[data-nav="chat"]').click()
        assert page.locator('#chatmode').input_value() == 'full'
        page.locator('#chatin').fill('Fixture question')
        page.locator('#chatin').press('Enter')
        page.get_by_text('Verified answer', exact=True).wait_for()
        assert requests[0]['mode'] == 'full'
        page.wait_for_function('!S.chatBusy')
        page.locator('#chatmode').select_option('quick')
        page.locator('#chatin').fill('Follow-up')
        page.locator('#chatin').press('Enter')
        page.wait_for_function('document.querySelectorAll(".msg.bot").length === 2 && !S.chatBusy')
        assert requests[1]['mode'] == 'quick' and requests[1]['messages']
        page.unroute('**/chat')
        page.route('**/chat', lambda route: route.fulfill(status=503, content_type='application/json',
                   body='{"detail":"Verification provider unavailable"}'))
        page.locator('#chatin').fill('Error fixture')
        page.locator('#chatin').press('Enter')
        page.get_by_text('Verification provider unavailable', exact=False).wait_for()
        page.set_viewport_size({'width': 390, 'height': 844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        target = Path('workspace/repair-current/studio-verified.png')
        page.screenshot(path=str(target), full_page=True)
        assert not errors, errors
        print('PASS: full mode, quick mode, conversation history, error display, mobile layout, no page errors.')
    finally:
        browser.close()
