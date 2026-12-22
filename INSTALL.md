# Installing your MJ Store template

These templates are plain HTML, CSS and JavaScript. There is nothing to install or build.

## 1. Preview on your computer
Unzip the package and double-click `index.html`. It opens in your browser.

## 2. Edit
1. Open the folder in [VS Code](https://code.visualstudio.com/) (free).
2. Change the business name, phone number, email, address and text in each `.html` file.
3. Change colours and fonts in the variables at the top of `style.css` (`--brand`, `--accent`, `--tint`).
4. Replace placeholder pictures with your own photos (put them in an `images/` folder).
5. Replace the WhatsApp number (`wa.me/91XXXXXXXXXX` or `919876543210`) on every page.
6. Update the `<title>` and `<meta name="description">` on every page for SEO.

## 3. Publish
- **Hostinger / cPanel**: open File Manager, go to `public_html`, upload all files and folders (keep the folder structure).
- **Netlify**: drag the folder onto https://app.netlify.com/drop.
- **GitHub Pages**: push the files to a repository and enable Pages in its settings.

## 4. Connect the contact form
The forms show a thank-you message but do not send email by themselves. Connect them to
Formspree, Google Forms, Web3Forms or your own backend (set the form `action`).

Need help? Open a support ticket from **Dashboard → Support** on MJ Store.
