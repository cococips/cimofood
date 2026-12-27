import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LandingExperience } from "@/components/LandingExperience";
import { getCatalogData, getSiteSettings } from "@/lib/store-repo";

// Cache katalog publik di CDN dan di-purge otomatis saat stok atau produk berubah.
export const revalidate = 60;

export default async function HomePage() {
  const [{ products, supabaseOffline }, { settings }] = await Promise.all([
    getCatalogData(),
    getSiteSettings(),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <LandingExperience
          products={products}
          settings={settings}
          supabaseOffline={Boolean(supabaseOffline)}
        />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
