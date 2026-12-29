// Blueprints and APIs. One entry = one card on the page. Footage: assets/film (credits.txt).
// "Product reviews" and "Loyalty points" use the prompts we really ran in Shell (tiktok-studio recordings, Dec 2026).
window.SHELLHUB = {
  blueprints: [
    { id: "reviews", api: "email", name: "Product reviews", does: "Star ratings and photos on every product page.",
      prompt: "Build me a product reviews app. Customers can leave a star rating and written review on any product page, and I approve each review before it shows up on the store. Let customers add a photo. Keep it in a draft." },
    { id: "loyalty", api: "email", name: "Loyalty points", does: "Shoppers earn points and spend them on discounts.",
      prompt: "Build me a loyalty app. Customers earn points for every dollar they spend, can see their points balance, and redeem points for a discount. Keep it in a draft." },
    { id: "options", api: "image", name: "Product options", does: "Engraving, gift wrap, colours and file uploads.",
      prompt: "Build me a product options app. I can add text fields, dropdowns, colour swatches and file uploads to the products I choose, each with an optional extra charge. Show them above Add to cart, and keep the choices on the cart and the order. Keep it in a draft." },
    { id: "tracking", api: "tracking", name: "Order tracking page", does: "One page where shoppers find their parcel.",
      prompt: "Build me an order tracking page. A shopper enters their order number and email, then sees what they ordered, the delivery status and the carrier's tracking link. Never show an order when the email does not match. Keep it in a draft." },
    { id: "bundles", api: "image", name: "Bundles", does: "Sell products together for one lower price.",
      prompt: "Build me a bundle app. I pick products for a bundle and set the discount. Show the bundle and the saving on each product page in it, and add all items to the cart together. Hide a bundle when any item is sold out. Keep it in a draft." },
    { id: "cod", api: "payment", name: "Cash on delivery", does: "Set a cash limit and tell shoppers in the cart.",
      prompt: "Build me a cash on delivery app. I set the largest order that can be paid in cash. When a cart is over that amount, show a short note in the cart asking the shopper to pay by card. Let me edit the words. Keep it in a draft." },
    { id: "stock", api: "sms", name: "Back in stock", does: "A “tell me when it's back” form on sold-out items.",
      prompt: "Build me a back-in-stock app. On sold-out products, show a form where shoppers ask to be told when it returns, and save their consent. Show me who is waiting for each product. Keep it in a draft." },
    { id: "giveaway", api: "shield", name: "Giveaway page", does: "Collect entries and pick a winner fairly.",
      prompt: "Build me a giveaway page. Shoppers enter with their name and email, one entry each. I set the start and end dates and the rules, and a button picks a random winner after it closes. Keep it in a draft." }
  ],
  apis: [
    { id: "email", name: "Email", does: "Send offers and review requests to customers who said yes.", find: "newsletter marketing campaign offer review request" },
    { id: "tracking", name: "Order tracking", does: "See where every parcel is, whoever carries it.", find: "parcel delivery shipping carrier where is my order" },
    { id: "image", name: "Image generation", does: "Turn one product photo into new scenes and banners.", find: "photo picture ai banner product scene" },
    { id: "shield", name: "Form protection", does: "Keep bots out of your sign-ups and giveaways.", find: "bot spam captcha security protect" },
    { id: "payment", name: "Payment rules", does: "Hide cash on delivery when an order is too big.", find: "cash on delivery cod hide payment method checkout" },
    { id: "sms", name: "SMS", does: "Text shoppers when an order ships or stock returns.", find: "text message phone whatsapp" }
  ]
};
