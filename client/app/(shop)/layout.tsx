import { CartProvider } from "@/lib/cart-context";
import Footer from "@/components/footer";
import Header from "@/components/header";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <Header />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </CartProvider>
  );
}
