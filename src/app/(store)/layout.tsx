import { getStorefront } from "@/lib/data";
import { Footer, Header, MobileNav, StoreProvider } from "@/components/store";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const store = await getStorefront();
  return (
    <StoreProvider products={store.products} settings={store.settings}>
      <Header categories={store.categories} />
      <main>{children}</main>
      <Footer categories={store.categories} />
      <a className="wa-float" href={`https://wa.me/${store.settings.whatsapp}?text=${encodeURIComponent("Hello North Super Mart! I need help with an order.")}`} target="_blank" rel="noreferrer">WhatsApp Us</a>
      <MobileNav />
    </StoreProvider>
  );
}
