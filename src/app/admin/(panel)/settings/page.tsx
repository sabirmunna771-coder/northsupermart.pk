import { getAdminData } from "@/lib/admin-data";
import { saveSettings } from "@/lib/actions";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const d = await getAdminData();
  const s = d.settings;
  return (
    <>
      <div className="admin-top"><h1>Store Settings</h1></div>
      <DbNotice connected={d.dbConnected} />
      <form className="form panel" action={saveSettings}>
        <input type="hidden" name="_back" value="/admin/settings" />
        <label>Announcement Bar Text<input name="announcement" defaultValue={s.announcement} /></label>
        <div className="two">
          <label>Delivery Charge (Rs.)<input name="deliveryCharge" type="number" min="0" defaultValue={s.deliveryCharge} /></label>
          <label>Free Delivery Over (Rs.)<input name="freeDeliveryThreshold" type="number" min="0" defaultValue={s.freeDeliveryThreshold} /></label>
        </div>
        <div className="two">
          <label>Phone 1<input name="phone1" defaultValue={s.phone1} /></label>
          <label>Phone 2<input name="phone2" defaultValue={s.phone2} /></label>
        </div>
        <div className="two">
          <label>WhatsApp Number (country code, no +)<input name="whatsapp" defaultValue={s.whatsapp} /></label>
          <label>Store Email<input name="email" type="email" defaultValue={s.email} placeholder="e.g. info@northsupermart.pk" /></label>
        </div>
        <label>Address<input name="address" defaultValue={s.address} /></label>
        <label>Returns Policy<textarea name="returnsPolicy" rows={4} defaultValue={s.returnsPolicy} /></label>
        <label>Privacy Policy<textarea name="privacyPolicy" rows={4} defaultValue={s.privacyPolicy} /></label>
        <label>Terms of Service<textarea name="termsPolicy" rows={4} defaultValue={s.termsPolicy} /></label>
        <button className="btn gold">Save Settings</button>
      </form>
    </>
  );
}
