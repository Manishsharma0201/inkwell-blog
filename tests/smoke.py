"""Run against the test build described in README. No external service needed."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.getenv('BASE_URL', 'http://localhost:4173')
user = {'$id': 'author', 'name': 'Taylor'}
story = {'$id':'story','userId':'author','title':'A hidden garden',
         'content':'<h2>Beginning</h2><p>Spring #nature</p><h2>End</h2>',
         'status':'active','featuredImage':'cover','$createdAt':'2025-04-20T00:00:00Z'}
calls = []
signed_in = False

def api(route):
    global signed_in
    req = route.request
    path = req.url.split('/v1')[-1].split('?')[0]
    calls.append((req.method, path))
    if path.startswith('/account/sessions') or (path == '/account' and req.method == 'POST'):
        signed_in = req.method != 'DELETE'
        return route.fulfill(json=user)
    if not signed_in:
        return route.fulfill(status=401,json={'message':'No session','code':401})
    if path == '/account':
        return route.fulfill(json=user)
    if path.startswith('/storage'):
        return route.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"/>')
    if path.endswith('/documents'):
        return route.fulfill(json={'documents':[story],'total':1})
    return route.fulfill(json={**story,'userId':'other'} if path.endswith('/other') else story)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
    page = browser.new_page()
    page.set_default_timeout(5000)
    page.on('pageerror',lambda e:print('Browser error:',e))
    page.route('**/v1/**',api)
    for path in ['/', '/post/story','/dashboard','/edit-post/story','/library','/add-post']:
        page.goto(base+path)
        expect(page.get_by_role('heading',name='Welcome back')).to_be_visible()
    assert all(p == '/account' for _,p in calls), calls
    def login():
        page.get_by_label('Email address').fill('reader@example.com')
        page.locator('input[type=password]').fill('test-only-password')
        page.get_by_role('button',name='Sign in',exact=True).click()
        expect(page.get_by_text(story['title'])).to_be_visible()
    login()
    page.get_by_role('searchbox').fill('unmatched')
    expect(page.get_by_text('No matches')).to_be_visible()
    page.get_by_text('Clear filters').click()
    page.get_by_role('button',name='Bookmark',exact=True).click()
    page.get_by_text('Library',exact=True).click()
    page.get_by_text(story['title']).click()
    expect(page.get_by_text('In this story')).to_be_visible()
    page.get_by_text('Sign out',exact=True).click()
    expect(page.get_by_text('Welcome back')).to_be_visible()
    assert ('DELETE','/account/sessions/current') in calls
    page.go_back()
    expect(page.get_by_text('Welcome back')).to_be_visible()
    expect(page.get_by_text(story['title'])).to_have_count(0)
    login()
    page.goto(base+'/edit-post/other')
    expect(page.get_by_role('alert')).to_contain_text('cannot edit')
    page.goto(base+'/dashboard')
    expect(page.get_by_text(story['title'])).to_be_visible()
    page.set_viewport_size({'width':375,'height':812})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    print('Session, discovery, bookmarks, owner checks and mobile layout passed')
    page.goto(base+'/add-post')
    page.get_by_label('Title',exact=True).fill('Recovered')
    page.locator('textarea').fill('<h2>Title</h2><p>Draft text</p>')
    expect(page.get_by_text('Text saved on this device')).to_be_visible()
    page.reload()
    page.get_by_text('Restore draft').click()
    expect(page.get_by_label('Title',exact=True)).to_have_value('Recovered')
    page.get_by_text('Preview',exact=True).click()
    expect(page.get_by_text('Draft text',exact=True)).to_be_visible()
    page.get_by_text('Sign out',exact=True).click()
    expect(page.get_by_text('Welcome back')).to_be_visible()
    page.get_by_text('Create an account').click()
    page.get_by_label('Display name').fill('New reader')
    page.get_by_label('Email address').fill('new@example.com')
    page.locator('input[type=password]').fill('test-only-password')
    page.get_by_role('button',name='Create account').click()
    expect(page.get_by_text(story['title'])).to_be_visible()
    print('Draft recovery, preview and signup passed')
    browser.close()
