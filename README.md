# YouFlix – Enterprise SaaS Streaming Platform 🍿

YouFlix is a fully functional, end-to-end monetized video streaming SaaS. Built to demonstrate advanced full-stack architectural patterns, it seamlessly integrates Next.js 15, Payload CMS 3.0, Stripe billing, and Mux video infrastructure to deliver a production-ready "Netflix-clone" experience.

---

## 🚀 Technical Highlights & Features

Unlike standard frontend clones, this application features a real, secure backend with automated subscription provisioning and video protection.

* **Advanced Access Control (The Paywall):** Security is baked directly into the database query layer. Payload CMS field-level access control physically strips premium Mux video IDs from the API response unless the user holds an active `pro` Stripe subscription, making frontend hacking impossible.
* **Asynchronous Webhooks:** Fully integrated Stripe webhooks (`checkout.session.completed` and `customer.subscription.deleted`) that automatically upgrade or revoke user access in the MongoDB database in real-time.
* **Serverless Media Streaming:** Adaptive HLS video streaming powered by Mux, ensuring high-quality, buffer-free playback across devices.
* **Polymorphic Database Relationships:** The "My List" feature utilizes polymorphic arrays in Payload, allowing a single data field to elegantly reference multiple separate collections (Movies and TV Shows).
* **Next.js 15 Server Actions:** Zero client-side API routes for mutations. Profile updates, avatar uploads (to a local media collection), and list toggling are all handled securely via React Server Actions and the Payload Local API.
* **Stripe Customer Portal:** Zero-friction billing management. Users are securely routed to Stripe-hosted portals to update cards or cancel plans.

## 🛠️ Tech Stack

* **Framework:** [Next.js 15](https://nextjs.org/) (App Router, Server Components)
* **Headless CMS & ORM:** [Payload 3.0](https://payloadcms.com/) (running seamlessly alongside Next.js)
* **Database:** [MongoDB](https://www.mongodb.com/) (Atlas)
* **Payments:** [Stripe](https://stripe.com/) (Checkout & Customer Portal)
* **Video Infrastructure:** [Mux](https://mux.com/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Language:** TypeScript

---

## 🧪 Live Demo / Test Accounts

You can view the live deployment here: [URL](https://youflix.jaeromeroman.com/)

To explore the premium features without entering a credit card, please use the following test account:
* **Email:** `testuser@example.com`
* **Password:** `Test123!`

---
