"""Optional end-to-end smoke: pip install playwright; playwright install chromium.
Run this script from any directory. Uses a temporary loopback server only.
Set PLAYWRIGHT_CHANNEL=chrome to use an installed Chrome browser.
"""
from pathlib import Path
import functools
import http.server
import os
import threading
from playwright.sync_api import sync_playwright, expect

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def run():
    docs = Path(__file__).resolve().parents[1] / 'docs'
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(QuietHandler, directory=str(docs)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            launch = {'headless': True}
            if os.getenv('PLAYWRIGHT_CHANNEL'):
                launch['channel'] = os.environ['PLAYWRIGHT_CHANNEL']
            if os.getenv('CHROMIUM_PATH'):
                launch['executable_path'] = os.environ['CHROMIUM_PATH']
            browser = p.chromium.launch(**launch)
            page = browser.new_page(viewport={'width': 390, 'height': 844})
            errors = []
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.get_by_role('button',name='Archive P-001').focus()
            page.keyboard.press('Enter')
            expect(page.get_by_role('button',name='Restore P-001')).to_be_focused()
            expect(page.locator('#addBill')).to_be_disabled()
            expect(page.locator('#patientId')).to_be_disabled()
            page.keyboard.press('Enter')
            expect(page.get_by_role('button',name='Archive P-001')).to_be_focused()
            page.locator('#patientId').select_option('P-001')
            page.locator('#amount').fill('37.25')
            page.locator('#addBill').click()
            page.get_by_role('button',name='Mark paid B-001').focus()
            page.keyboard.press('Enter')
            expect(page.get_by_role('button',name='Mark pending B-001')).to_be_focused()
            expect(page.locator('#paid')).to_have_text('$37.25')
            page.get_by_role('button',name='Remove B-001').focus()
            page.keyboard.press('Enter')
            expect(page.locator('#addBill')).to_be_focused()
            page.get_by_role('button',name='Undo last change').click()
            expect(page.locator('#paid')).to_have_text('$37.25')
            page.get_by_role('button',name='Load example records').click()
            expect(page.locator('#patientsCount')).to_have_text('3')
            expect(page.locator('#pending')).to_have_text('$175.00')
            expect(page.locator('#paid')).to_have_text('$37.75')
            page.get_by_role('button',name='Reset demo').click()
            expect(page.locator('#patientsCount')).to_have_text('0')
            page.get_by_role('button',name='Undo last change').click()
            expect(page.locator('#patientsCount')).to_have_text('3')
            expect(page.locator('#paid')).to_have_text('$37.75')
            expect(page.locator('#undo')).to_be_disabled()
            # A draft must never follow the browser's automatic selection to a
            # different patient after archiving, deleting, or replacing records.
            patient, amount, add = (page.locator('#'+s) for s in ('patientId','amount','addBill'))
            expect(patient).to_have_value('')
            expect(add).to_be_disabled()
            patient.select_option('P-002')
            amount.fill('77.19')
            page.get_by_role('button',name='Add synthetic patient').click()
            expect(patient).to_have_value('P-002')
            expect(amount).to_have_value('77.19')
            page.get_by_role('button',name='Archive P-002').click()
            expect(patient).to_have_value('')
            expect(amount).to_have_value('')
            expect(add).to_be_disabled()
            expect(page.locator('#bills li')).to_have_count(3)
            expect(page.locator('#pending')).to_have_text('$175.00')
            patient.select_option('P-004')
            amount.fill('30.65')
            page.get_by_role('button',name='Remove P-004').click()
            expect(patient).to_have_value('')
            expect(add).to_be_disabled()
            patient.select_option('P-001')
            amount.fill('66.78')
            page.get_by_role('button',name='Load example records').click()
            expect(patient).to_have_value('')
            expect(amount).to_have_value('')
            patient.select_option('P-001')
            amount.fill('66.78')
            patient.select_option('P-002')
            expect(amount).to_have_value('')
            amount.fill('0.01')
            add.click()
            expect(page.locator('#pending')).to_have_text('$175.01')
            expect(page.locator('#bills li').last).to_contain_text('B-004 - P-002 - $0.01')
            expect(amount).to_have_value('')
            add.click()
            expect(page.locator('#bills li')).to_have_count(4)
            amount.fill('19.80')
            page.get_by_role('button',name='Undo last change').click()
            expect(patient).to_have_value('')
            expect(add).to_be_disabled()
            expect(page.locator('#pending')).to_have_text('$175.00')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__ == '__main__':
    run()
    print('Mobile browser smoke passed')
