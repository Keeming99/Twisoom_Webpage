# Twisoom shop - Owner's guide

You never need to touch any code. Everything is done on your admin page.

## Log in
1. Go to your website address and add `/admin` at the end, e.g. `twisoom.com/admin`.
2. Enter your email and password. Bookmark this page on your phone.
3. Tap **Log out** when you are done on a shared device.

## Add a new bouquet
1. Tap **Add bouquet**.
2. Tap **Choose file** and pick a photo (take a new one or choose from your gallery). Bright, natural light on a plain background looks best. Big photos are shrunk automatically.
3. Type the bouquet name, the price in RM (numbers only, e.g. `129` or `129.90`), choose a category and write a short description (flowers used, size, colours).
4. Leave **Available** selected. Tick **Show on the homepage** if you want it featured (the first 4 featured bouquets show on the home page).
5. Tap **Save bouquet**. When you see "Saved!", it is already live on your website.

## Change a price, name, description or photo
1. Tap **Bouquets** and find the bouquet (use the search box).
2. Tap **Edit**, change what you need. To replace the photo, choose a new file; leave it alone to keep the old one.
3. Tap **Save changes**.

## Mark a bouquet Sold Out (or Available again)
In the **Bouquets** list, tap the green **Available** / red **Sold out** button next to the bouquet. It switches instantly. Sold-out bouquets are hidden from customers unless they tick "Also show sold-out bouquets".

## Delete a bouquet
Tap **Delete**, then confirm. The bouquet and its photo are removed permanently. If you might sell it again, mark it Sold Out instead.

## Categories
Tap **Categories** to add a new one (e.g. "Mother's Day"). It appears as a filter in the shop and in the category list when you add bouquets. A category can only be deleted when no bouquet uses it.

## When customers order
Orders arrive in your WhatsApp as a message: bouquets, quantities, prices, subtotal, name, phone, date and pickup/delivery details. Reply to confirm availability, delivery fee and payment. Nothing is paid or stored on the website.

## Change your WhatsApp number, phone, address or opening hours
Ask your web helper, or in Vercel: Project -> Settings -> Environment Variables -> edit the value (e.g. `NEXT_PUBLIC_WHATSAPP_NUMBER`) -> Deployments -> Redeploy. The WhatsApp number is country code + digits only, e.g. `60123456789`.

## Forgot your password
Ask the person who set up Supabase to open Authentication -> Users -> your email -> Send password recovery (or set a new password).

## Tips
* Keep the description short and useful. Mention the flowers and approximate size.
* Update availability every morning so customers see what is really in stock.
* If something looks wrong on the website, refresh the page first.
