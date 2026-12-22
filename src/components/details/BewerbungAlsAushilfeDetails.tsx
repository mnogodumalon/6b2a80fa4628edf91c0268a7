import type { BewerbungAlsAushilfe } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface BewerbungAlsAushilfeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: BewerbungAlsAushilfe;
}

export function BewerbungAlsAushilfeDetails({
  record,
}: BewerbungAlsAushilfeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('bewerbung_als_aushilfe', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('bewerbung_als_aushilfe', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('bewerbung_als_aushilfe', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('bewerbung_als_aushilfe', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('bewerbung_als_aushilfe', 'gewuenschter_bereich')} value={record.fields.gewuenschter_bereich} format="pill" />
        <RecordField label={fieldLabel('bewerbung_als_aushilfe', 'nachricht')} value={record.fields.nachricht} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.BEWERBUNG_ALS_AUSHILFE} recordId={record.record_id} readOnly={!perms.canWrite('bewerbung_als_aushilfe')} />
    </>
  );
}
