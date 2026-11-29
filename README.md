# Mojo Marz — Static GitHub Site

A clean, static recreation of mojomarz.com designed for GitHub Pages. Shopify commerce, cart, customer accounts, product data, currency selectors and Shopify-only scripts have intentionally been removed.

## Publish on GitHub Pages

1. Create a new GitHub repository.
2. Upload **the contents of this folder** to the repository root.
3. Commit the files.
4. Open **Settings → Pages** in GitHub.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the `main` branch and `/ (root)` folder, then save.

## Fast edits

Most future settings live in:

`assets/js/site-config.js`

Change the contact email, announcement, social links, YouTube playlist, Shopify CDN artwork references, and future shop URL there.

### Future store

When a shop/payment portal is ready, edit:

```js
shopOpen: true,
shopUrl: 'https://YOUR-SHOP-OR-PAYMENT-LINK.com',
```

You can then point buttons or future product cards to `shopUrl`, or add individual payment links per product.

## Images

`assets/images/logo.png` is local and included in the repository.

The six artwork images originally supplied are currently referenced by their Shopify CDN URLs in `assets/js/site-config.js`. If you later upload the original image files, place them in `assets/images/` and replace those URLs with local paths such as:

```js
fullCollection: 'assets/images/full-collection.png'
```

This is recommended before permanently shutting down the original Shopify store, so the static site no longer depends on Shopify's CDN.

## Contact form

The contact form currently opens the visitor's default email application using `mailto:`. Replace the placeholder address in `site-config.js`. A form service (Formspree, Basin, Netlify Forms, custom backend, etc.) can be connected later.

## Newsletter

The newsletter UI is preserved but intentionally inactive. Connect it later to the provider of your choice.

## YouTube

The Dunk Videos page embeds playlist:

`PLVlzbU585p1hcvDzW0wTkVweOQ_U1_azH`

Update `youtubePlaylistId` in `site-config.js` if that changes.

## Custom domain

After GitHub Pages is live, add `mojomarz.com` under **Settings → Pages → Custom domain** and update DNS with your domain provider according to GitHub's current instructions.
