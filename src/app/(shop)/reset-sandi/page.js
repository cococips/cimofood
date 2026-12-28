import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";
import { getAuthenticatedUser, getSiteSettings } from "@/lib/store-repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Atur Kata Sandi Baru | CimoFood",
};

export default async function ResetSandiPage({ searchParams }) {
  const sp = await searchParams;
  const errorCode = sp?.error ? String(sp.error) : "";

  const [user, { settings }] = await Promise.all([
    getAuthenticatedUser(),
    getSiteSettings(),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <ResetPasswordForm
          hasRecoverySession={Boolean(user)}
          errorCode={errorCode}
        />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
