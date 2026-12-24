# OpenSI Charity

A simple static website for **OpenSI Charity**, a non-profit initiative that gives anyone free AI code and image generation.

- Anyone who wants code or an image submits a prompt through the request form.
- The site has a MetaMask donation section to help fund the service.
- Generation is intended to use models the charity is permitted to run, such as open-weight models or official API access.

This is a **demo front end**. There is no backend: submitted requests are saved only in the visitor's own browser (`localStorage`) and are not sent anywhere.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and content |
| `style.css` | Styling (mobile-friendly) |
| `script.js` | Request form, local request list, MetaMask connect, copy address |
| `README.md` | This file |

No build step or dependencies are needed.

## View it locally

Option 1 – open the file directly:

```bash
# from the repository folder
xdg-open index.html      # Linux
open index.html          # macOS
```

Option 2 – run a small local server (recommended, so clipboard copy works):

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Replace the donation wallet address

The site currently shows the **placeholder** address `0xYOUR_WALLET_ADDRESS_HERE`. It is not a real wallet.

1. Open `index.html`.
2. Find this line inside the donation section:

   ```html
   <code id="donation-address">0xYOUR_WALLET_ADDRESS_HERE</code>
   ```

3. Replace `0xYOUR_WALLET_ADDRESS_HERE` with the charity's real wallet address.
4. Remove or update the warning paragraph that begins with "⚠️ Placeholder address".
5. Save, commit and push. GitHub Pages updates automatically.

## Enable GitHub Pages

1. On GitHub, open the repository and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then click **Save**.
4. After a minute or so the site is available at <https://qtechsi.github.io/opensi-charity/>.

From the command line:

```bash
gh api -X POST repos/QTechSI/opensi-charity/pages -f "source[branch]=main" -f "source[path]=/"
```
