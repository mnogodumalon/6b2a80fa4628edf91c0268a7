import type { Aushaenge } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface AushaengeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Aushaenge;
}

export function AushaengeDetails({
  record,
}: AushaengeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('aushaenge', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('aushaenge', 'text')} value={record.fields.text} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('aushaenge', 'gueltig_bis')} value={record.fields.gueltig_bis} format="date" />
        <RecordField label={fieldLabel('aushaenge', 'wichtig')} value={record.fields.wichtig} format="bool" />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.AUSHAENGE} recordId={record.record_id} readOnly={!perms.canWrite('aushaenge')} />
    </>
  );
}
