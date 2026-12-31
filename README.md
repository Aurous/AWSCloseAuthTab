# AWSCloseAuthTab

A small Chrome extension that closes the leftover browser tab after you sign in to AWS VPN Client.

## The problem

With single sign-on, AWS VPN Client opens your browser to authenticate. When you finish, the browser lands on `http://127.0.0.1:35001/`, a page served by the VPN client that tells you to close the window. It never closes itself, so every connection leaves another dead tab behind.

## How it works

1. [`contentScript.js`](contentScript.js) runs only on `http://127.0.0.1:35001/`. If the page contains the text "close this window", it messages the background service worker.
2. [`background.js`](background.js) waits one second, so you can see that sign-in finished, then closes that tab.

## Install

1. Clone or download this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select this folder.

## Permissions

The extension requests no API permissions. Its only access is the content script on `http://127.0.0.1:35001/`; it can't read any other site. Closing a tab by its ID doesn't need the `tabs` permission.

It collects no data and makes no network requests.

## Tests

The tests use Node's built-in test runner (Node 22 or later), with nothing to install:

```sh
node --test
```

## License

[MIT](LICENSE)
