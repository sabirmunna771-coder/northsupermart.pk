import type { Metadata } from "next";
export const metadata: Metadata = { title: "Frequently Asked Questions", description: "Delivery, Cash on Delivery, returns and ordering help for North Super Mart." };
const FAQS = [
  ["How do I place an order?", "Add products to your cart and complete checkout with your name, phone and address, or order directly on WhatsApp at +92 344 8679256. We confirm every order by phone or WhatsApp before dispatch."],
  ["Do you offer Cash on Delivery?", "Yes. You pay in cash when your order arrives at your doorstep, anywhere in Pakistan."],
  ["What are the delivery charges?", "Delivery is Rs. 250, and free on orders over Rs. 5,000. The exact charge is shown at checkout before you confirm."],
  ["How long does delivery take?", "Most orders arrive in 2 to 5 working days depending on your city. Remote areas may take a little longer."],
  ["Can I return a product?", "Yes, unused products in original packaging can be returned within 7 days of delivery. Message us on WhatsApp with your order number to start a return."],
  ["How do I track my order?", "Use the Track Order page with your order number and the phone number you used at checkout."],
  ["How do I use a coupon code?", "Enter your code in the coupon box at checkout and press Apply Coupon. For example, NEWYEAR10 gives 10% off orders over Rs. 2,000."],
  ["Is the shilajit pure?", "Our shilajit is sourced from the high mountains of Gilgit-Baltistan and packed in small batches. If you are ever unsure about a product, message us on WhatsApp before ordering."],
];
export default function FaqPage() {
  return (
    <div className="wrap page faq">
      <span className="eyebrow">Help Centre</span><h1>Frequently Asked Questions</h1>
      {FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </div>
  );
}
